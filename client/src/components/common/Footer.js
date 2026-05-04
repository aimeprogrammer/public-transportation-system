import React from 'react';
import { Container } from 'react-bootstrap';
import { useCyberpunkTheme } from '../../context/ThemeContext';

const Footer = () => {
  const { theme } = useCyberpunkTheme();
  
  return (
    <footer className="cyber-footer mt-auto py-4 position-relative overflow-hidden">
      <Container className="text-center position-relative">
        <div className="mb-3">
          <h5 style={{ 
            color: theme.primary, 
            fontFamily: '"Orbitron", monospace',
            letterSpacing: '0.1em',
            textShadow: `0 0 20px ${theme.primary}`
          }}>
            ZERA TRANSPORT SYSTEM
          </h5>
        </div>
        
        <p className="mb-3" style={{ color: theme.textSecondary, fontSize: '0.95rem' }}>
          &copy; {new Date().getFullYear()} ZERA Transportation Ltd | All Rights Reserved
        </p>
        
        <div className="d-flex justify-content-center flex-wrap gap-3 mb-3">
          <div style={{ color: theme.textSecondary, fontSize: '0.85rem' }}>
            <strong>Status:</strong> Active
          </div>
          <div style={{ color: theme.success, fontSize: '0.85rem' }}>
            <strong>Network:</strong> Online
          </div>
          <div style={{ color: theme.primary, fontSize: '0.85rem' }}>
            <strong>Version:</strong> v2.1 Cyberpunk
          </div>
        </div>
        
        <div style={{ 
          borderTop: `1px solid ${theme.border}`,
          paddingTop: '1rem',
          marginTop: '1rem',
          color: theme.textSecondary,
          fontSize: '0.8rem'
        }}>
          React + Node.js based system | Cyberpunk Design Edition
        </div>
      </Container>
      
      {/* Matrix scanlines */}
      <div className="scanlines position-absolute top-0 start-0 w-100 h-100" style={{ opacity: 0.2 }} />
    </footer>
  );
};

export default Footer;
