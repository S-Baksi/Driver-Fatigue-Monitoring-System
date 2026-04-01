import React from 'react';

const Navbar = ({ location, navigate, children }) => (
  <nav className="navbar">
    <div className="navbar-brand" onClick={() => navigate('/')} role="button" tabIndex={0}>
      <div className="navbar-logo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
      </div>
      <div>
        <div className="navbar-title">FatigueGuard</div>
        <div className="navbar-subtitle">Driver Safety System</div>
      </div>
    </div>

    <div className="navbar-center">
      <button
        className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
        Live Monitor
      </button>
      <button
        className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}
        onClick={() => navigate('/analytics')}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        Analytics
      </button>
    </div>

    <div className="navbar-actions">
      {children}
    </div>
  </nav>
);

export default Navbar;
