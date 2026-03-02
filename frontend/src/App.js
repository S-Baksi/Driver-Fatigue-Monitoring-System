import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Monitoring from "./Monitoring";
import Analytics from "./Analytics";
import "./styles.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Monitoring />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </Router>
  );
}

export default App;