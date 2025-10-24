"use client"
import Link from 'next/link'
import type { ReactNode } from 'react'

export type QuickLink = {
  id: string
  label: string
  url: string
  icon: ReactNode
}

export default function QuickActions({ links }: { links: QuickLink[] }) {
  const items = links.slice(0, 9)
  return (
    <div className="qa-panel sticky top-4">
      <div className="qa-main atlas-card p-4" aria-label="Quick actions">
        <p className="qa-text">Hover for your tools</p>
        <div className="qa-main_back" />
        {items.map(item => (
          <Link
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="qa-card"
            title={item.label}
            aria-label={item.label}
          >
            <div className="qa-icon text-white/90">
              {item.icon}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}


