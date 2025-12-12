import React from 'react';

const ComicLogo = ({ className = "" }: { className?: string }) => {
  return (
    <svg 
      viewBox="0 0 400 200" 
      className={className} 
      xmlns="http://www.w3.org/2000/svg"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="4" dy="4" stdDeviation="2" floodColor="rgba(0,0,0,0.5)"/>
        </filter>
        <linearGradient id="textGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id="boltGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>

      {/* Background Badge Circle */}
      <circle cx="200" cy="100" r="105" fill="#0c4a6e" stroke="#fbbf24" strokeWidth="6" />
      <circle cx="200" cy="100" r="95" fill="none" stroke="#000" strokeWidth="2" opacity="0.3" strokeDasharray="4 4"/>

      {/* Sunburst Lines behind text */}
      <g stroke="#0ea5e9" strokeWidth="2" opacity="0.3">
        <line x1="200" y1="100" x2="200" y2="10" />
        <line x1="200" y1="100" x2="290" y2="100" />
        <line x1="200" y1="100" x2="200" y2="190" />
        <line x1="200" y1="100" x2="110" y2="100" />
        <line x1="200" y1="100" x2="265" y2="35" />
        <line x1="200" y1="100" x2="135" y2="35" />
        <line x1="200" y1="100" x2="265" y2="165" />
        <line x1="200" y1="100" x2="135" y2="165" />
      </g>

      {/* Text Group */}
      <g style={{ fontFamily: 'Bangers, cursive', fontSize: '90px', fontWeight: 'bold' }} filter="url(#shadow)">
        {/* FAB - Moved further Left (x=50) to clear the bolt completely */}
        <text 
          x="50" 
          y="130" 
          fill="url(#textGradient)" 
          stroke="#fff" 
          strokeWidth="3"
          transform="rotate(-12 100 130)"
        >
          FAB
        </text>

        {/* Lightning Bolt */}
        <path 
          d="M 190 60 L 210 60 L 195 90 L 220 90 L 185 150 L 195 105 L 175 105 Z" 
          fill="url(#boltGradient)" 
          stroke="black" 
          strokeWidth="3"
          transform="rotate(5 200 100)"
        />

        {/* JOB - Moved further Right (x=270) to clear the bolt completely */}
        <text 
          x="270" 
          y="130" 
          fill="url(#textGradient)" 
          stroke="#fff" 
          strokeWidth="3"
          transform="rotate(-5 300 130)"
        >
          JOB
        </text>
      </g>

      {/* Subtext - Increased Font Size significantly and contrast */}
      <path id="curve" d="M 90 160 Q 200 190 310 160" fill="transparent" />
      <text width="400">
        <textPath 
            xlinkHref="#curve" 
            startOffset="50%" 
            textAnchor="middle" 
            fill="#fff" 
            stroke="#000"
            strokeWidth="3" 
            paintOrder="stroke"
            fontSize="28px" 
            fontFamily="Bangers, cursive" 
            letterSpacing="2"
        >
          FIND A BLOODY JOB
        </textPath>
      </text>
    </svg>
  );
};

export default ComicLogo;