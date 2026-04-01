import React from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, ReferenceLine
} from "recharts";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const color = val < 30 ? "#10b981" : val < 60 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{
      background: "#0d1b2e", border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 8, padding: "8px 14px", fontSize: 13, color
    }}>
      Score: <strong>{val}</strong>
    </div>
  );
};

const FatigueChart = ({ history = [] }) => {
  if (!history.length) {
    return (
      <div className="empty-state" style={{ height: 200 }}>
        <div className="empty-state-icon">📊</div>
        Waiting for data...
      </div>
    );
  }

  const data = history.map((value, i) => ({ t: i + 1, score: value }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
        <XAxis dataKey="t" tick={{ fill: "#3d5a7a", fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: "#3d5a7a", fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={60} stroke="rgba(239,68,68,0.3)" strokeDasharray="4 4" />
        <ReferenceLine y={30} stroke="rgba(245,158,11,0.25)" strokeDasharray="4 4" />
        <Area
          type="monotone" dataKey="score"
          stroke="#3b82f6" strokeWidth={2.5}
          fill="url(#scoreGrad)" dot={false} isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default FatigueChart;
