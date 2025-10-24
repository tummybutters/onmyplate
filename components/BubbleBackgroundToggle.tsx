"use client"
import { useState, useEffect } from 'react'

type BackgroundStyle = 'starry' | 'sunset'

type BubbleBackgroundToggleProps = {
  onStyleChange: (style: BackgroundStyle) => void
}

export default function BubbleBackgroundToggle({ onStyleChange }: BubbleBackgroundToggleProps) {
  // Initialize with saved preference immediately
  const [style, setStyle] = useState<BackgroundStyle>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bubbleBackgroundStyle') as BackgroundStyle
      return saved || 'starry'
    }
    return 'starry'
  })

  // Sync initial style with parent on mount
  useEffect(() => {
    onStyleChange(style)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleStyle = () => {
    const newStyle: BackgroundStyle = style === 'starry' ? 'sunset' : 'starry'
    setStyle(newStyle)
    onStyleChange(newStyle)
    localStorage.setItem('bubbleBackgroundStyle', newStyle)
  }

  return (
    <button
      onClick={toggleStyle}
      className="group relative z-40"
      aria-label="Toggle background style"
    >
      <div className="relative w-10 h-10 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/15 transition-all duration-300 flex items-center justify-center">
        {style === 'starry' ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        )}
      </div>
      
      {/* Tooltip */}
      <span className="absolute left-12 top-1/2 -translate-y-1/2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        {style === 'starry' ? 'Switch to Sunset' : 'Switch to Starry Night'}
      </span>
    </button>
  )
}

export type { BackgroundStyle }
