"use client"
import { TimelineItem } from '@/components/types'

interface TimelineTabProps {
  items: TimelineItem[]
  onAdd: () => void
}

export default function TimelineTab({ items, onAdd }: TimelineTabProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">Timeline</h4>
        <button onClick={onAdd} className="px-3 py-1.5 rounded-lg bg-coral text-white text-sm hover:shadow-card transition-smooth">Add Update</button>
      </div>
      <ol className="relative border-l border-white/10 pl-4">
        {items.map(item => (
          <li key={item.id} className="mb-4 ml-2">
            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-coral" />
            <time className="text-xs text-white/60">{item.date}</time>
            <p className="text-sm mt-1 text-white/90">{item.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

