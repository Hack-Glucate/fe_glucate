import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const lightColors = {
  background: '#f8fafc',
  card: '#ffffff',
  textPrimary: '#0f172a',
  textSecondary: '#64748b',
  border: '#e2e8f0',
  primary: '#14b8a6',
  primaryLight: '#ccfbf1',
  danger: '#ef4444',
  dangerLight: '#fef2f2',
  warning: '#d97706',
  warningLight: '#fef3c7',
  info: '#3b82f6',
  infoLight: '#e0e7ff',
  iconBg: '#f1f5f9',
};

const darkColors = {
  background: '#020617', // Very dark slate
  card: '#0f172a', // Dark slate for cards
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  border: '#1e293b',
  primary: '#14b8a6', // Teal stands out well on dark
  primaryLight: '#115e59', // Darker teal for badges
  danger: '#ef4444',
  dangerLight: '#7f1d1d',
  warning: '#d97706',
  warningLight: '#78350f',
  info: '#3b82f6',
  infoLight: '#1e3a8a',
  iconBg: '#1e293b',
};

const ThemeContext = createContext({
  isDarkMode: false,
  toggleTheme: () => {},
  colors: lightColors,
});

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(false); // Default to false for now, can be systemColorScheme === 'dark'

  // If you want it to automatically follow system theme on load:
  // useEffect(() => {
  //   setIsDarkMode(systemColorScheme === 'dark');
  // }, [systemColorScheme]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const theme = {
    isDarkMode,
    toggleTheme,
    colors: isDarkMode ? darkColors : lightColors,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
