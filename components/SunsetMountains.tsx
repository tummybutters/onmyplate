"use client";

import React from "react";

export default function SunsetMountains(): JSX.Element {
  return (
    <svg
      className="absolute inset-x-0 bottom-0 h-[56%] w-[150%] -left-[25%]"
      viewBox="0 0 1440 540"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <defs>
        {/* Warm snow glow for caps */}
        <linearGradient id="snowGlow" x1="70%" y1="0%" x2="30%" y2="100%">
          <stop offset="0%" stopColor="#ffe1c5" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.78" />
        </linearGradient>

        {/* Depth palettes (warm slate to graphite) */}
        <linearGradient id="farPoly" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7a6a50" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#5e5140" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="midPoly" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5d5144" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#4b4338" stopOpacity="0.78" />
        </linearGradient>
        <linearGradient id="nearPoly" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#363636" />
          <stop offset="100%" stopColor="#2a2b2e" />
        </linearGradient>
      </defs>

      {/* FAR TRIANGLE STRIP */}
      <g>
        <path
          fill="url(#farPoly)"
          d="M0 420 L120 360 L240 410 L360 365 L480 395 L600 372 L720 402 L840 372 L960 398 L1080 382 L1200 392 L1320 370 L1440 385 L1440 540 L0 540 Z"
        />
      </g>

      {/* MID TRIANGLE STRIP */}
      <g>
        <path
          fill="url(#midPoly)"
          d="M0 455 L160 380 L300 390 L450 350 L600 372 L760 342 L900 360 L1050 350 L1220 370 L1440 382 L1440 540 L0 540 Z"
        />
      </g>

      {/* NEAR TRIANGLES WITH SNOW CAPS */}
      <g>
        <path
          fill="url(#nearPoly)"
          d="M0 480 L220 392 L360 420 L520 360 L700 382 L880 340 L1080 402 L1260 420 L1440 440 L1440 540 L0 540 Z"
        />

        {/* Snowcaps as small triangles on select peaks */}
        <path fill="url(#snowGlow)" opacity="0.9" d="M204 398 L228 384 L250 398 Z" />
        <path fill="url(#snowGlow)" opacity="0.92" d="M500 364 L524 350 L545 364 Z" />
        <path fill="url(#snowGlow)" opacity="0.92" d="M864 346 L888 334 L908 348 Z" />
        <path fill="url(#snowGlow)" opacity="0.9" d="M1064 404 L1086 392 L1106 404 Z" />
      </g>
    </svg>
  );
}


