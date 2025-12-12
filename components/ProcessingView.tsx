import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface ProcessingViewProps {
  currentStep: number; // 0, 1, 2, or 3 (done)
}

const ProcessingView: React.FC<ProcessingViewProps> = ({ currentStep }) => {
  const steps = [
    {
      id: 0,
      title: 'The Analyst',
      description: 'Hunting for Clues...',
      // Super Detective
      avatar: '🦸‍♀️', 
      secondaryAvatar: '🔍',
      color: 'bg-fab-cyan',
      animation: 'animate-bounce-slow'
    },
    {
      id: 1,
      title: 'The Strategist',
      description: 'Plotting the Plan...',
      // Super Mastermind
      avatar: '🦸‍♂️',
      secondaryAvatar: '⚡',
      color: 'bg-fab-pink',
      animation: 'animate-pulse-fast'
    },
    {
      id: 2,
      title: 'The Tailleur',
      description: 'Stitching the Suit...',
      // Super Creator
      avatar: '🧙‍♂️',
      secondaryAvatar: '✂️',
      color: 'bg-fab-lime',
      animation: 'animate-spin-slow'
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-12">
      <h2 className="text-4xl font-bangers text-center mb-12 animate-pulse text-fab-pink drop-shadow-md tracking-wider">
        ASSEMBLING TEAM...
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        {steps.map((step) => {
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          const isPending = currentStep < step.id;

          return (
            <div
              key={step.id}
              className={`
                relative p-6 border-4 border-black rounded-xl transition-all duration-500 overflow-visible
                ${isActive ? `shadow-neon-pink bg-white transform -translate-y-2` : ''}
                ${isCompleted ? 'bg-green-50 opacity-90 border-green-600' : ''}
                ${isPending ? 'bg-gray-100 opacity-50' : ''}
              `}
            >
              <div className="flex flex-col items-center text-center space-y-4 z-10 relative">
                {/* Avatar Container */}
                <div className={`
                  w-32 h-32 rounded-full flex items-center justify-center border-4 border-black
                  ${step.color} shadow-comic relative overflow-hidden group
                `}>
                  {isCompleted ? (
                    <span className="text-6xl animate-bounce">✅</span>
                  ) : (
                    <>
                        <span className={`text-7xl z-10 ${isActive ? step.animation : 'grayscale filter'}`}>
                            {step.avatar}
                        </span>
                        {/* Secondary floating icon */}
                        <span className={`absolute top-2 right-4 text-3xl opacity-80 ${isActive ? 'animate-float' : 'hidden'}`}>
                            {step.secondaryAvatar}
                        </span>
                    </>
                  )}
                  
                  {/* Comic Action Lines background effect */}
                  {isActive && (
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.3)_10px,rgba(255,255,255,0.3)_20px)] animate-spin-slow opacity-30"></div>
                  )}
                  
                  {/* Badge */}
                  {isActive && (
                      <div className="absolute -top-2 -right-2 bg-fab-yellow border-2 border-black rounded-full p-2 animate-spin z-20 shadow-sm">
                        <Loader2 className="w-6 h-6" />
                      </div>
                  )}
                </div>
                
                <div>
                  <h3 className={`font-bangers text-3xl tracking-wide ${isActive ? 'text-fab-purple' : 'text-gray-600'}`}>
                    {step.title}
                  </h3>
                  
                  <div className={`
                    mt-3 px-3 py-1 border-2 border-black inline-block shadow-sm font-bold text-sm uppercase tracking-wider
                    ${isActive ? 'bg-fab-yellow text-black rotate-1' : 'bg-white text-gray-400'}
                  `}>
                    {isCompleted ? "MISSION COMPLETE" : isActive ? step.description : "STANDBY"}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProcessingView;