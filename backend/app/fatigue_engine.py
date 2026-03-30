import cv2
import numpy as np
import time
from collections import deque
from scipy.spatial import distance as dist
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.vision.core import image as mp_image_module

from .config import *

class FatigueEngine:

    def __init__(self, model_path):
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.FaceLandmarkerOptions(
            base_options=base_options,
            num_faces=1
        )
        self.detector = vision.FaceLandmarker.create_from_options(options)

        # State Variables
        self.COUNTER = 0
        self.perclos_window = deque(maxlen=PERCLOS_WINDOW)
        self.blink_times = deque()
        self.yawn_events = 0
        self.last_yawn_time = 0
        self.head_drop_counter = 0
        self.smoothed_fatigue = 0
        self.drowsy_counter = 0
        self.prev_eye_closed = False

        # Facial Landmarks
        self.LEFT_EYE = [33, 160, 158, 133, 153, 144]
        self.RIGHT_EYE = [362, 385, 387, 263, 373, 380]
        
        # Mouth landmarks for yawn detection
        self.MOUTH_UPPER = [13, 14]  # Upper lip
        self.MOUTH_LOWER = [17, 18]  # Lower lip
        self.MOUTH_LEFT = [78]        # Left corner
        self.MOUTH_RIGHT = [308]      # Right corner

        # Threshold values
        self.EYE_AR_THRESH = 0.25
        self.YAWN_THRESH = YAWN_DETECTION_THRESHOLD

    def eye_aspect_ratio(self, eye):
        """Calculate Eye Aspect Ratio (EAR)"""
        A = dist.euclidean(eye[1], eye[5])
        B = dist.euclidean(eye[2], eye[4])
        C = dist.euclidean(eye[0], eye[3])
        return (A + B) / (2.0 * C)

    def mouth_aspect_ratio(self, landmarks, h, w):
        """Calculate Mouth Aspect Ratio for yawn detection"""
        try:
            upper = np.array([landmarks[i].x * w, landmarks[i].y * h] for i in self.MOUTH_UPPER)
            lower = np.array([landmarks[i].x * w, landmarks[i].y * h] for i in self.MOUTH_LOWER)
            left = np.array([landmarks[self.MOUTH_LEFT[0]].x * w, landmarks[self.MOUTH_LEFT[0]].y * h])
            right = np.array([landmarks[self.MOUTH_RIGHT[0]].x * w, landmarks[self.MOUTH_RIGHT[0]].y * h])
            
            vertical_dist = np.mean([dist.euclidean(upper[i], lower[i]) for i in range(len(upper))])
            horizontal_dist = dist.euclidean(left, right)
            
            mar = vertical_dist / horizontal_dist if horizontal_dist > 0 else 0
            return mar
        except:
            return 0

    def head_pose_estimation(self, landmarks, h, w):
        """Estimate head pose to detect head drop"""
        try:
            # Reference points
            nose = np.array([landmarks[1].x * w, landmarks[1].y * h])
            forehead = np.array([landmarks[10].x * w, landmarks[10].y * h])
            chin = np.array([landmarks[152].x * w, landmarks[152].y * h])
            
            # Calculate vertical distance (head drop indicates larger distance from forehead to chin)
            vertical_distance = dist.euclidean(forehead, chin)
            
            # Normalize by face height to make it scale-invariant
            face_height = dist.euclidean(forehead, chin)
            
            # Simple head drop detection: if forehead is significantly lower than expected
            head_drop_score = (chin[1] - forehead[1]) / (h + 1)  # Normalized y-coordinate difference
            
            return head_drop_score
        except:
            return 0

    def detect_yawn(self, landmarks, h, w):
        """Detect yawn based on mouth opening"""
        mar = self.mouth_aspect_ratio(landmarks, h, w)
        current_time = time.time()
        
        # Check if enough time has passed since last yawn
        if current_time - self.last_yawn_time > YAWN_COOLDOWN_FRAMES / 30:  # 30 FPS assumed
            if mar > self.YAWN_THRESH:
                self.yawn_events += 1
                self.last_yawn_time = current_time
                return True
        return False

    def detect_head_drop(self, landmarks, h, w):
        """Detect head drop based on pose estimation"""
        head_drop_score = self.head_pose_estimation(landmarks, h, w)
        
        if head_drop_score > HEAD_DROP_DETECTION_THRESHOLD:
            self.head_drop_counter += 1
            if self.head_drop_counter >= HEAD_DROP_FRAMES:
                return True
        else:
            self.head_drop_counter = 0
        
        return False

    def process_frame(self, frame):
        """Process video frame and calculate fatigue score"""
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        mp_image = mp_image_module.Image(
            image_format=mp_image_module.ImageFormat.SRGB,
            data=rgb
        )

        result = self.detector.detect(mp_image)

        status = "NO_FACE"
        fatigue_score = 0
        yawn_detected = False
        head_drop_detected = False

        if result.face_landmarks:
            landmarks = result.face_landmarks[0]
            h, w, _ = frame.shape

            # ===== EYE DETECTION =====
            left_eye = [(int(landmarks[i].x * w), int(landmarks[i].y * h)) for i in self.LEFT_EYE]
            right_eye = [(int(landmarks[i].x * w), int(landmarks[i].y * h)) for i in self.RIGHT_EYE]

            ear = (self.eye_aspect_ratio(left_eye) + self.eye_aspect_ratio(right_eye)) / 2.0
            eye_closed = ear < self.EYE_AR_THRESH

            # ===== BLINK DETECTION =====
            current_time = time.time()
            if self.prev_eye_closed and not eye_closed:
                self.blink_times.append(current_time)
            self.prev_eye_closed = eye_closed

            while self.blink_times and current_time - self.blink_times[0] > 60:
                self.blink_times.popleft()

            blink_rate = len(self.blink_times)

            # ===== PERCLOS CALCULATION =====
            self.perclos_window.append(1 if eye_closed else 0)
            perclos = (sum(self.perclos_window) / len(self.perclos_window)) * 100 if self.perclos_window else 0

            # ===== EYE CLOSURE COUNTER =====
            if eye_closed:
                self.COUNTER += 1
            else:
                self.COUNTER = 0

            # ===== YAWN DETECTION =====
            yawn_detected = self.detect_yawn(landmarks, h, w)

            # ===== HEAD DROP DETECTION =====
            head_drop_detected = self.detect_head_drop(landmarks, h, w)

            # ===== FATIGUE SCORE CALCULATION =====
            # Total possible score: 40 (PERCLOS) + 20 (blink) + 20 (eye closure) + 15 (yawn) + 10 (head drop) = 105
            # But capped at 100
            
            fatigue_score = 0
            
            # 1. PERCLOS Contribution (40 points max)
            fatigue_score += min(perclos, 40)
            
            # 2. Blink Rate Contribution (20 points max)
            if blink_rate < 8:
                fatigue_score += 20  # Severe: Very low blink rate
            elif blink_rate < 12:
                fatigue_score += 10  # Abnormal: Low blink rate
            
            # 3. Continuous Eye Closure Contribution (20 points max)
            if self.COUNTER >= EYE_AR_CONSEC_FRAMES:
                fatigue_score += 20
            
            # 4. Yawn Detection Contribution (15 points max)
            if yawn_detected:
                fatigue_score += YAWN_CONTRIBUTION
            
            # 5. Head Drop Detection Contribution (10 points max)
            if head_drop_detected:
                fatigue_score += HEAD_DROP_CONTRIBUTION
            
            # Cap fatigue score at 100
            fatigue_score = min(fatigue_score, 100)
            
            # ===== TEMPORAL SMOOTHING =====
            # Exponential moving average: 80% previous + 20% current
            self.smoothed_fatigue = 0.8 * self.smoothed_fatigue + 0.2 * fatigue_score

            # ===== STATUS CLASSIFICATION =====
            if self.smoothed_fatigue < 30:
                status = "NORMAL"
                self.drowsy_counter = 0
            elif self.smoothed_fatigue < 60:
                status = "TIRED"
                self.drowsy_counter = 0
            else:
                self.drowsy_counter += 1
                if self.drowsy_counter >= DROWSY_CONFIRM_FRAMES:
                    status = "DROWSY"
                else:
                    status = "TIRED"

        return {
            "status": status,
            "fatigue_score": round(self.smoothed_fatigue, 2),
            "yawn_detected": yawn_detected,
            "head_drop_detected": head_drop_detected,
            "metrics": {
                "blink_rate": len(self.blink_times) if result.face_landmarks else 0,
                "perclos": round(perclos, 2) if result.face_landmarks else 0,
                "eye_closure_frames": self.COUNTER if result.face_landmarks else 0
            }
        } if result.face_landmarks else {
            "status": "NO_FACE",
            "fatigue_score": 0,
            "yawn_detected": False,
            "head_drop_detected": False,
            "metrics": {
                "blink_rate": 0,
                "perclos": 0,
                "eye_closure_frames": 0
            }
        }