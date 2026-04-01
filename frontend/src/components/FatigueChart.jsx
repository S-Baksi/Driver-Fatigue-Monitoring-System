import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const color = val < 30 ? '#10b981' : val < 60 ? '#f59e0b' : '#ef4444';
  const label = val < 30 ? 'Alert' : val < 60 ? 'Tired' : 'Drowsy';
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">Fatigue Score</div>
      <div className="chart-tooltip-value" style={{ color }}>{Math.round(val)}</div>
      <div className="chart-tooltip-status" style={{ color }}>{label}</div>
    </div>
  );
};

const FatigueChart = ({ history = [], height = 190 }) => {
  if (!history.length) {
    return (
      <div className="empty-state" style={{ height }}>
        <div className="empty-state-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        </div>
        <span>Waiting for data...</span>
      </div>
    );
  }

  const data = history.map((value, i) => ({ t: i + 1, score: value }));
  const latest = history[history.length - 1] ?? 0;
  const strokeColor = latest < 30 ? '#10b981' : latest < 60 ? '#f59e0b' : '#ef4444';
  const stopColor = latest < 30 ? '#10b981' : latest < 60 ? '#f59e0b' : '#ef4444';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={stopColor} stopOpacity={0.35} />
            <stop offset="95%" stopColor={stopColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" vertical={false} />
        <XAxis dataKey="t" tick={{ fill: '#2e4a66', fontSize: 10 }} tickLine={false} axisLine={false} />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: '#2e4a66', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          ticks={[0, 30, 60, 100]}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.08)', strokeWidth: 1 }} />
        <ReferenceLine y={60} stroke="rgba(239,68,68,0.3)" strokeDasharray="5 4" label={{ value: 'Drowsy', fill: 'rgba(239,68,68,0.5)', fontSize: 9, position: 'insideTopRight' }} />
        <ReferenceLine y={30} stroke="rgba(245,158,11,0.25)" strokeDasharray="5 4" label={{ value: 'Tired', fill: 'rgba(245,158,11,0.45)', fontSize: 9, position: 'insideTopRight' }} />
        <Area
          type="monotone"
          dataKey="score"
          stroke={strokeColor}
          strokeWidth={2}
          fill="url(#scoreGrad)"
          dot={false}
          isAnimationActive={false}
          activeDot={{ r: 4, fill: strokeColor, stroke: '#0c1525', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default FatigueChart;
