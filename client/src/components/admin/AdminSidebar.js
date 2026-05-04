import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCyberpunkTheme } from '../../context/ThemeContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTachometerAlt, faUserClock, faBuilding, faTruck,
  faRoad, faChartLine, faBell, faCog, faBars, faTimes,
  faChevronLeft, faChevronRight
} from '@fortawesome/free-solid-svg-icons';

const menuItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: faTachometerAlt, color: 'primary' },
  { path: '/admin/pending-approvals', label: 'Pending Approvals', icon: faUserClock, color: 'warning' },
  { path: '/admin/companies', label: 'Companies', icon: faBuilding, color: 'info' },
  { path: '/admin/drivers', label: 'Drivers', icon: faTruck, color: 'success' },
  { path: '/admin/trips', label: 'Trips', icon: faRoad, color: 'secondary' },
  { path: '/admin/reports', label: 'Reports', icon: faChartLine, color: 'danger' },
  { path: '/admin/notifications', label: 'Notifications', icon: faBell, color: 'warning' },
  { path: '/admin/settings', label: 'Settings', icon: faCog, color: 'primary' },
];

const AdminSidebar = ({ onToggle }) => {
  const { theme } = useCyberpunkTheme();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const isActive = (path) => location.pathname === path;

  const handleToggle = useCallback(() => {
    setCollapsed(prev => !prev);
    if (onToggle) onToggle(!collapsed);
  }, [collapsed, onToggle]);

  const handleMobileToggle = useCallback(() => {
    setMobileOpen(prev => !prev);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Listen for custom toggle event from Header
  useEffect(() => {
    const handleSidebarToggle = () => handleMobileToggle();
    window.addEventListener('toggle-admin-sidebar', handleSidebarToggle);
    return () => window.removeEventListener('toggle-admin-sidebar', handleSidebarToggle);
  }, [handleMobileToggle]);

  const sidebarWidth = collapsed ? '80px' : '260px';

  const createParticles = (e, color) => {
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          left: ${e.clientX}px;
          top: ${e.clientY}px;
          width: 5px;
          height: 5px;
          background: ${color};
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          box-shadow: 0 0 10px ${color};
          animation: particleFloat 0.8s ease-out forwards;
        `;
        document.body.appendChild(particle);
        setTimeout(() => particle.remove(), 800);
      }, i * 30);
    }
  };

  // Tooltip handler
  const handleTooltipShow = useCallback((e, label) => {
    if (collapsed) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltip(label);
      setTooltipPos({
        x: rect.right + 10,
        y: rect.top + rect.height / 2,
      });
    }
  }, [collapsed]);

  const handleTooltipHide = useCallback(() => {
    setTooltip(null);
  }, []);

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(5px)',
            zIndex: 1020,
          }}
        />
      )}

      {/* Mobile Toggle Button (visible only on small screens) */}
      <button
        className="admin-mobile-toggle d-lg-none"
        onClick={handleMobileToggle}
        style={{
          position: 'fixed',
          top: '80px',
          left: mobileOpen ? '270px' : '15px',
          zIndex: 1040,
          width: '45px',
          height: '45px',
          borderRadius: '12px',
          background: theme.cardBg,
          border: `2px solid ${theme.primary}`,
          color: theme.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: `0 0 20px ${theme.primary}40`,
          transition: 'all 0.3s ease',
        }}
      >
        <FontAwesomeIcon icon={mobileOpen ? faTimes : faBars} />
      </button>

      {/* Sidebar */}
      <aside
        className="admin-sidebar"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: sidebarWidth,
          background: `linear-gradient(180deg, ${theme.background} 0%, ${theme.cardBg} 100%)`,
          borderRight: `1px solid ${theme.border}`,
          zIndex: 1030,
          transition: 'all 0.4s cubic-bezier(0.23, 1, 0.320, 1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: `4px 0 30px rgba(0,0,0,0.4)`,
          transform: mobileOpen ? 'translateX(0)' : undefined,
        }}
      >
        {/* Scanlines */}
        <div
          className="scanlines"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: 0.15,
            zIndex: 1,
          }}
        />

        {/* Logo Section */}
        <div
          className="sidebar-logo"
          style={{
            padding: collapsed ? '1.5rem 0.5rem' : '1.5rem 1.5rem',
            borderBottom: `1px solid ${theme.border}`,
            textAlign: 'center',
            position: 'relative',
            zIndex: 2,
            minHeight: '80px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              width: collapsed ? '40px' : '50px',
              height: collapsed ? '40px' : '50px',
              borderRadius: '12px',
              background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: collapsed ? '0' : '0.75rem',
              boxShadow: `0 0 20px ${theme.primary}50`,
              transition: 'all 0.3s ease',
            }}
          >
            <span style={{ color: theme.background, fontWeight: 900, fontSize: collapsed ? '1rem' : '1.3rem' }}>A</span>
          </div>
          {!collapsed && (
            <h5
              style={{
                color: theme.textPrimary,
                fontFamily: '"Orbitron", monospace',
                fontWeight: 700,
                letterSpacing: '0.1em',
                margin: 0,
                fontSize: '0.9rem',
                textShadow: `0 0 15px ${theme.primary}`,
              }}
            >
              ADMIN PANEL
            </h5>
          )}
        </div>

        {/* Navigation Menu */}
        <nav
          className="sidebar-nav flex-grow-1"
          style={{
            padding: '1rem 0.75rem',
            overflowY: 'auto',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {menuItems.map((item, index) => {
            const active = isActive(item.path);
            const itemIndex = menuItems.findIndex(m => m.path === item.path);
            const hovered = hoveredIndex === itemIndex;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="sidebar-link"
                onMouseEnter={(e) => {
                  setHoveredIndex(menuItems.findIndex(m => m.path === item.path));
                  handleTooltipShow(e, item.label);
                }}
                onMouseLeave={() => {
                  setHoveredIndex(null);
                  handleTooltipHide();
                }}
                onClick={(e) => createParticles(e, theme[item.color])}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: collapsed ? '0.875rem' : '0.875rem 1.25rem',
                  marginBottom: '0.5rem',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  color: active ? theme.background : theme.textPrimary,
                  background: active
                    ? `linear-gradient(135deg, ${theme[item.color]}, ${theme[item.color]}dd)`
                    : hovered
                      ? `linear-gradient(135deg, ${theme[item.color]}15, transparent)`
                      : 'transparent',
                  border: active ? `1px solid ${theme[item.color]}` : `1px solid transparent`,
                  boxShadow: active
                    ? `0 0 20px ${theme[item.color]}40, inset 0 0 10px ${theme[item.color]}20`
                    : hovered
                      ? `0 4px 15px ${theme[item.color]}20`
                      : 'none',
                  transition: 'all 0.3s cubic-bezier(0.23, 1, 0.320, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                }}
              >
                {/* Active indicator strip */}
                {active && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '4px',
                      height: '60%',
                      background: theme.background,
                      borderRadius: '0 4px 4px 0',
                      boxShadow: `0 0 10px ${theme.background}`,
                    }}
                  />
                )}

                <FontAwesomeIcon
                  icon={item.icon}
                  style={{
                    fontSize: '1.1rem',
                    width: '24px',
                    textAlign: 'center',
                    color: active ? theme.background : theme[item.color],
                    filter: active ? 'none' : `drop-shadow(0 0 8px ${theme[item.color]})`,
                    transition: 'all 0.3s ease',
                  }}
                />

                {!collapsed && (
                  <span
                    style={{
                      marginLeft: '0.875rem',
                      fontWeight: active ? 700 : 500,
                      fontSize: '0.9rem',
                      letterSpacing: '0.5px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '150px',
                      opacity: collapsed ? 0 : 1,
                      transition: 'opacity 0.3s ease',
                    }}
                    title={item.label}
                  >
                    {item.label}
                  </span>
                )}

                {/* Glow effect on hover */}
                {hovered && !active && (
                  <div
                    style={{
                      position: 'absolute',
                      right: '10px',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: theme[item.color],
                      boxShadow: `0 0 10px ${theme[item.color]}`,
                      animation: 'pulse 2s infinite',
                    }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Collapse Toggle (desktop only) */}
        <div
          className="sidebar-footer d-none d-lg-flex"
          style={{
            padding: '1rem',
            borderTop: `1px solid ${theme.border}`,
            position: 'relative',
            zIndex: 2,
            justifyContent: 'center',
          }}
        >
          <button
            onClick={handleToggle}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'transparent',
              border: `1px solid ${theme.border}`,
              color: theme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = theme.primary;
              e.currentTarget.style.color = theme.primary;
              e.currentTarget.style.boxShadow = `0 0 15px ${theme.primary}30`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.color = theme.textSecondary;
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <FontAwesomeIcon icon={collapsed ? faChevronRight : faChevronLeft} />
          </button>
        </div>
      </aside>

      {/* Tooltip for collapsed state */}
      {tooltip && collapsed && (
        <div
          style={{
            position: 'fixed',
            left: tooltipPos.x,
            top: tooltipPos.y,
            transform: 'translateY(-50%)',
            background: theme.cardBg,
            color: theme.textPrimary,
            padding: '0.5rem 0.75rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            border: `1px solid ${theme.primary}`,
            boxShadow: `0 0 15px ${theme.primary}50`,
            zIndex: 2000,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            backdropFilter: 'blur(10px)',
            animation: 'fadeIn 0.2s ease-in',
          }}
        >
          {tooltip}
          <div
            style={{
              position: 'absolute',
              right: '100%',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '0',
              height: '0',
              borderRight: `5px solid ${theme.cardBg}`,
              borderTop: '5px solid transparent',
              borderBottom: '5px solid transparent',
              marginRight: '-1px',
            }}
          />
        </div>
      )}

      <style>{`
        .admin-sidebar {
          scrollbar-width: thin;
          scrollbar-color: ${theme.primary}40 transparent;
        }
        .admin-sidebar::-webkit-scrollbar {
          width: 5px;
        }
        .admin-sidebar::-webkit-scrollbar-track {
          background: transparent;
        }
        .admin-sidebar::-webkit-scrollbar-thumb {
          background: ${theme.primary}40;
          border-radius: 3px;
        }

        @media (max-width: 991.98px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }
          .admin-sidebar.mobile-open {
            transform: translateX(0);
          }
        }

        .sidebar-link::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
          animation: slideIn 0.4s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(-50%);
          }
        }

        @keyframes particleFloat {
          0% {
            transform: translateY(0) translateX(0);
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) translateX(${Math.random() > 0.5 ? 30 : -30}px);
            opacity: 0;
          }
        }

        @keyframes slideIn {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </>
  );
};

export default AdminSidebar;
