import React from "react";

const EventLog = ({ events = [] }) => {
  if (!events.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">✅</div>
        No drowsy events recorded
      </div>
    );
  }

  return (
    <ul className="event-list">
      {events.map((event, i) => (
        <li key={i} className="event-item">
          <span className="event-icon">⚠️</span>
          <span className="event-msg">{event.message}</span>
          <span className="event-time" style={{ marginLeft: "auto" }}>{event.time}</span>
        </li>
      ))}
    </ul>
  );
};

export default EventLog;
