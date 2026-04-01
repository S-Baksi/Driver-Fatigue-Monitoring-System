import React from 'react';

const EVENT_CONFIG = {
  drowsy: {
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
    ),
    cls: 'event-danger',
  },
  yawn: {
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M8 15s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
    ),
    cls: 'event-warn',
  },
  head: {
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>
    ),
    cls: 'event-warn',
  },
};

const EventLog = ({ events = [], maxItems, compact }) => {
  const displayed = maxItems ? events.slice(0, maxItems) : events;

  if (!displayed.length) {
    return (
      <div className="empty-state" style={{ height: compact ? 80 : 200 }}>
        <div className="empty-state-icon">
          <svg width={compact ? 24 : 36} height={compact ? 24 : 36} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <span>No events recorded</span>
      </div>
    );
  }

  return (
    <ul className={`event-list ${compact ? 'event-list-compact' : ''}`}>
      {displayed.map((event, i) => {
        const cfg = EVENT_CONFIG[event.type] || EVENT_CONFIG.drowsy;
        return (
          <li key={i} className={`event-item ${cfg.cls}`}>
            <span className="event-icon">{cfg.icon}</span>
            <span className="event-msg">{event.message}</span>
            <span className="event-time">{event.time}</span>
          </li>
        );
      })}
    </ul>
  );
};

export default EventLog;
