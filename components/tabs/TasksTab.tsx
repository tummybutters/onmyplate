"use client"
import { TaskItem } from '@/components/types'
import { useState } from 'react'

interface TasksTabProps {
  items: TaskItem[]
  onAdd: (title: string) => void
  onToggle: (id: string) => void
}

export default function TasksTab({ items, onAdd, onToggle }: TasksTabProps) {
  const [input, setInput] = useState('')

  return (
    <div className="space-y-3">
      <form
        onSubmit={e => { e.preventDefault(); if (input.trim()) { onAdd(input.trim()); setInput('') } }}
        className="flex gap-2"
      >
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Add task"
          className="flex-1 rounded-lg border border-white/10 bg-white/5 text-white placeholder:text-white/50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-coral/60" />
        <button className="px-3 py-2 rounded-lg bg-coral text-white hover:shadow-card transition-smooth">Add</button>
      </form>

      <ul className="space-y-2">
        {items.map(task => (
          <li key={task.id} className="flex items-start gap-3 p-3 rounded-lg border border-white/10 bg-white/5">
            <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} className="mt-1 h-4 w-4 rounded" />
            <div className="flex-1 text-white">
              <p className={`text-sm ${task.done ? 'line-through text-white/50' : 'text-white/90'}`}>{task.title}</p>
              {task.due && <p className="text-xs text-white/60 mt-0.5">Due {task.due}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

