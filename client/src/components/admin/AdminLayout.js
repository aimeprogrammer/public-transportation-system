import React, { useState, useCallback } from 'react';
import { useCyberpunkTheme } from '../../context/ThemeContext';
import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
  const { theme } = useCyberpunkTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleSidebarToggle = useCallback((collapsed) => {
    setSidebarCollapsed(collapsed);
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundColor: theme.background,
        color: theme.textPrimary,
        overflow: 'hidden',
      }}
    >
      {/* Background layers */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          background: `
            radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.3) 0%, transparent 50%),
            linear-gradient(135deg, ${theme.background} 0%, ${theme.cardBg} 100%)
          `,
          pointerEvents: 'none',
        }}
      />

      {/* Scanlines overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
          background: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(0, 243, 255, 0.03) 2px,
              rgba(0, 243, 255, 0.03) 4px
            )
          `,
          opacity: 0.7,
        }}
      />

      {/* Sidebar */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <AdminSidebar onToggle={handleSidebarToggle} />
      </div>

      {/* Main Content Area */}
      <main
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative',
          zIndex: 5,
          marginLeft: sidebarCollapsed ? '80px' : '260px',
          transition: 'margin-left 0.4s cubic-bezier(0.23, 1, 0.320, 1)',
          padding: '2rem 1.5rem',
        }}
        className="admin-main-content"
      >
        {children}
      </main>

      {/* Mobile responsive - adjust sidebar position */}
      <style>{`
        @media (max-width: 991.98px) {
          .admin-main-content {
            margin-left: 0 !important;
            padding: 1rem 0.75rem;
          }
        }

        /* Custom scrollbar for main content */
        .admin-main-content {
          scrollbar-width: thin;
          scrollbar-color: ${theme.primary}40 transparent;
        }

        .admin-main-content::-webkit-scrollbar {
          width: 8px;
        }

        .admin-main-content::-webkit-scrollbar-track {
          background: transparent;
        }

        .admin-main-content::-webkit-scrollbar-thumb {
          background: ${theme.primary}40;
          border-radius: 4px;
        }

        .admin-main-content::-webkit-scrollbar-thumb:hover {
          background: ${theme.primary}80;
        }

        /* Smooth scrolling */
        .admin-main-content {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
