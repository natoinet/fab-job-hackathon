import React from 'react';

interface ComicButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
  disabled?: boolean;
}

const ComicButton: React.FC<ComicButtonProps> = ({ 
  onClick, 
  children, 
  variant = 'primary', 
  className = '',
  disabled = false
}) => {
  const baseStyle = "font-bangers text-xl px-8 py-4 transform transition-all border-4 border-black shadow-comic hover:shadow-comic-hover hover:translate-x-1 hover:translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto text-center";
  
  const variants = {
    // Gradient Pink/Red for Primary
    primary: "bg-gradient-to-r from-fab-pink to-red-600 text-white uppercase tracking-wider",
    secondary: "bg-fab-cyan text-black hover:bg-cyan-300",
    danger: "bg-red-500 text-white hover:bg-red-600",
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default ComicButton;