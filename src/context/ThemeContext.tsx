'use client';

import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';

interface ThemeColors {
  bg: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
}

interface ThemeContextType {
  colors: ThemeColors;
  nextTheme: () => void;
}

const THEME_COLORS = [
  '#e6af2e', // Yellow
  '#ff9f1c', // Orange
  '#0b4f6c', // Dark Blue
  '#1b998b', // Teal
  '#ff9b71', // Coral
];

const ThemeContext = createContext<ThemeContextType | null>(null);

function hexToRgb(hex: string) {
  hex = hex.replace('#', '');
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16),
  };
}

function getContrastColor(hexColor: string): string {
  const rgb = hexToRgb(hexColor);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? '#1a1a1a' : '#f5f5f5';
}

function getMutedColor(hexColor: string): string {
  const rgb = hexToRgb(hexColor);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? 'rgba(26, 26, 26, 0.6)' : 'rgba(245, 245, 245, 0.6)';
}

function getBorderColor(hexColor: string): string {
  const rgb = hexToRgb(hexColor);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.15)';
}

function getAccentColor(currentIndex: number): string {
  const accentIndex = (currentIndex + 2) % THEME_COLORS.length;
  return THEME_COLORS[accentIndex];
}

function calculateColors(index: number): ThemeColors {
  const bgColor = THEME_COLORS[index];
  return {
    bg: bgColor,
    text: getContrastColor(bgColor),
    muted: getMutedColor(bgColor),
    border: getBorderColor(bgColor),
    accent: getAccentColor(index),
  };
}

function getInitialIndex(): number {
  if (typeof window === 'undefined') return 0;
  const stored = localStorage.getItem('themeIndex');
  return stored !== null ? parseInt(stored) : Math.floor(Math.random() * THEME_COLORS.length);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const initializedRef = useRef(false);
  const [colorIndex, setColorIndex] = useState(0);
  const [colors, setColors] = useState<ThemeColors>(() => calculateColors(0));

  // Initialize theme on mount (client-side only)
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const index = getInitialIndex();
    setColorIndex(index);
    setColors(calculateColors(index));

    // Rotate for next visit
    const nextIndex = (index + 1) % THEME_COLORS.length;
    localStorage.setItem('themeIndex', nextIndex.toString());
  }, []);

  // Apply CSS variables when colors change
  useEffect(() => {
    document.documentElement.style.setProperty('--bg', colors.bg);
    document.documentElement.style.setProperty('--text', colors.text);
    document.documentElement.style.setProperty('--muted', colors.muted);
    document.documentElement.style.setProperty('--border', colors.border);
    document.documentElement.style.setProperty('--accent', colors.accent);
  }, [colors]);

  const nextTheme = () => {
    const newIndex = (colorIndex + 1) % THEME_COLORS.length;
    setColorIndex(newIndex);
    setColors(calculateColors(newIndex));
    localStorage.setItem('themeIndex', newIndex.toString());
  };

  return (
    <ThemeContext.Provider value={{ colors, nextTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
