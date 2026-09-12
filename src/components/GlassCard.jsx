import React from 'react';

export default function GlassCard({ children, className = '', hoverEffect = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`glass-panel rounded-lg p-6 ${hoverEffect ? 'glass-panel-hover cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
