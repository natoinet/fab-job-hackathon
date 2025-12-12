import React from 'react';

interface HeroPanelProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'halftone';
}

const HeroPanel: React.FC<HeroPanelProps> = ({ title, children, className = '', variant = 'default' }) => {
  const halftoneStyle = {
    // White background with opacity
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    // Radial gradient for the "Dot" halftone effect
    backgroundImage: 'radial-gradient(#000 1px, transparent 1px)',
    backgroundSize: '10px 10px',
    border: '4px solid black',
    boxShadow: '8px 8px 0px 0px rgba(0,0,0,1)'
  };

  return (
    <div 
      className={`p-6 relative ${variant === 'default' ? 'bg-white border-4 border-black shadow-comic' : ''} ${className}`}
      style={variant === 'halftone' ? halftoneStyle : {}}
    >
      {title && (
        <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 bg-transparent z-10 w-full text-center">
             {variant === 'default' ? (
                <div className="inline-block bg-fab-lime border-2 border-black px-4 py-1 transform -rotate-2 shadow-sm">
                   <h3 className="font-bangers text-xl text-black uppercase">{title}</h3>
                </div>
             ) : null}
        </div>
      )}
      {children}
    </div>
  );
};

export default HeroPanel;