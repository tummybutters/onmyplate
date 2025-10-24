"use client"
import { NoteItem } from '@/components/types'
import { useState } from 'react'

interface NotesTabProps {
  items: NoteItem[]
  onAdd: (text: string) => void
}

export default function NotesTab({ items, onAdd }: NotesTabProps) {
  const [text, setText] = useState('')
  return (
    <div className="space-y-3">
      <form
        onSubmit={e => { e.preventDefault(); if (text.trim()) { onAdd(text.trim()); setText('') } }}
        className="space-y-2"
      >
        <textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Jot down a note"
          className="w-full rounded-lg border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-coral/60" />
        <div className="flex justify-end">
          <button className="px-3 py-2 rounded-lg bg-coral text-white hover:shadow-card transition-smooth">Save Note</button>
        </div>
      </form>

      <ul className="space-y-2">
        {items.map(n => (
          <li key={n.id} className="p-3 rounded-lg border border-black/5 bg-white">
            <p className="text-sm">{n.text}</p>
            <p className="text-xs text-black/50 mt-1">{n.createdAt}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

