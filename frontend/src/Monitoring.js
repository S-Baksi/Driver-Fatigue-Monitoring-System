import React from "react";
import CameraFeed from "./components/CameraFeed";


const Monitoring = () => {

  

  return (
    <div className="monitoring-page">

      <header className="top-bar">
        <h2>Driver Fatigue Monitoring</h2>

      </header>

      <div className="monitoring-container">
        <CameraFeed />
      </div>

    </div>
  );
};

export default Monitoring;