"use client"

import { useMemo, useState } from 'react'
import { BookOpen, Lightbulb, Link as LinkIcon } from 'lucide-react'
import type { NoteItem } from '@/components/types'

interface LearnTabProps {
  notes: NoteItem[]
  onAddNote: (text: string) => void
}

export default function LearnTab({ notes, onAddNote }: LearnTabProps) {
  const [noteDraft, setNoteDraft] = useState('')
  const [resourceLink, setResourceLink] = useState('')

  const sortedNotes = useMemo(
    () => notes.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [notes]
  )

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = noteDraft.trim()
    const link = resourceLink.trim()
    if (!body && !link) return

    const composed = link ? `${body ? `${body}\n` : ''}${link}` : body
    if (!composed) return

    onAddNote(composed)
    setNoteDraft('')
    setResourceLink('')
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 text-white">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Learning Vault
            </p>
            <h2 className="text-xl font-semibold text-white">Capture what you want to master next</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-black/20 p-5">
          <label className="text-xs font-medium uppercase tracking-[0.2em] text-white/40">
            Key takeaway or question
          </label>
          <textarea
            value={noteDraft}
            onChange={(event) => setNoteDraft(event.target.value)}
            rows={4}
            placeholder="Summarize the lesson, doc, or idea you want future-you to remember."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white placeholder:text-white/40 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
          />

          <label className="text-xs font-medium uppercase tracking-[0.2em] text-white/40">
            Reference link (optional)
          </label>
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <LinkIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/40" />
              <input
                value={resourceLink}
                onChange={(event) => setResourceLink(event.target.value)}
                placeholder="https://docs.example.com"
                className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-coral/40 transition-transform hover:scale-[1.02]"
            >
              Save Insight
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Synthesized Notes
            </p>
            <h2 className="text-xl font-semibold text-white">Keep revisiting to reinforce</h2>
          </div>
        </div>

        {sortedNotes.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-white/10 bg-black/15 p-6 text-sm text-white/50">
            Drop links, takeaways, or screenshots to start growing your knowledge garden.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedNotes.map((note) => (
              <article
                key={note.id}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-5 transition-shadow hover:shadow-lg hover:shadow-coral/20"
              >
                <div className="absolute inset-0 rounded-2xl border border-white/5 opacity-0 transition-opacity group-hover:opacity-100" />
                <time className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/35">
                  {new Date(note.createdAt).toLocaleDateString()}
                </time>
                <p className="mt-3 whitespace-pre-line text-sm text-white/85 leading-relaxed">
                  {note.text}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

