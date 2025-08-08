
import * as React from 'react';

export const Logo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    width="100"
    height="100"
    {...props}
  >
    <defs>
      <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: 'hsl(var(--primary) / 0.8)', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <path
      fill="url(#logo-gradient)"
      d="M85,10H15C9.477,10,5,14.477,5,20v60c0,5.523,4.477,10,10,10h70c5.523,0,10-4.477,10-10V20C95,14.477,90.523,10,85,10z"
    />
    <path
      fill="hsl(var(--background))"
      d="M 95,30 70,5 5,70 30,95 z"
      transform="translate(0, 0) scale(1)"
      opacity="0.8"
    />
    <g fill="hsl(var(--card-foreground))">
      <path d="M68.75,40.35a25,25,0,1,0-23.9,35.1l-4.7,4.7a32,32,0,1,1,28.6-44.5Z" />
      <path d="M72.9,34.2l12.5-12.5-9.2,21.7Z" />
    </g>
    <text
      x="50"
      y="60"
      fontSize="30"
      fill="hsl(var(--card-foreground))"
      textAnchor="middle"
      dominantBaseline="middle"
      fontWeight="bold"
    >
      $
    </text>
  </svg>
);
