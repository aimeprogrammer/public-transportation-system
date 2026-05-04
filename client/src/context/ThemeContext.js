import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const CyberpunkTheme = {
  primary: '#00f3ff',     // Neon Cyan
  secondary: '#b026ff',   // Neon Purple  
  success: '#00ff9d',     // Neon Green
  warning: '#ffb300',     // Neon Amber
  danger: '#ff3a3a',      // Neon Red
  info: '#00d4ff',        // Bright Cyan
  background: '#0a0e1a',  // Void Dark
  cardBg: '#131829',      // Matrix Black
  border: '#1e2438',      // Cyber Border
  textPrimary: '#e0e5f0', // Ghost White
  textSecondary: '#8892b0', // Steel Blue
  glow: 'rgba(0, 243, 255, 0.5)'
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(CyberpunkTheme);

  useEffect(() => {
    // Apply CSS variables globally
    Object.entries(theme).forEach(([key, value]) => {
      document.documentElement.style.setProperty(`--cyber-${key}`, value);
    });
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useCyberpunkTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useCyberpunkTheme must be used within ThemeProvider');
  }
  return context;
};

