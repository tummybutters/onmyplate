"use client"

import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Compass, Sparkles, Target } from 'lucide-react'
import PriorityTodoPanel from '@/components/PriorityTodoPanel'
import type {
  CompletedPriorityItem,
  Project,
  PriorityItem,
  TimelineItem,
} from '@/components/types'

interface DirectionTabProps {
  project: Project
  onUpdateMission: (mission: string | null) => void
  onAddMilestone: (payload: { text: string; date?: string }) => void
  onAddPriority: (text: string, type: 'priority' | 'todo') => void
  onDeletePriority: (id: string) => void
  onMovePriority: (id: string, newType: 'priority' | 'todo', newOrder: number) => void
  onCompletePriority: (id: string) => void
  completedPriorities: CompletedPriorityItem[]
  priorities: PriorityItem[]
  timeline: TimelineItem[]
}

export default function DirectionTab({
  project,
  onUpdateMission,
  onAddMilestone,
  onAddPriority,
  onDeletePriority,
  onMovePriority,
  onCompletePriority,
  completedPriorities,
  priorities,
  timeline,
}: DirectionTabProps) {
  const [isEditingMission, setIsEditingMission] = useState(!project.missionStatement)
  const [missionDraft, setMissionDraft] = useState(project.missionStatement ?? '')
  const [milestoneText, setMilestoneText] = useState('')
  const [milestoneDate, setMilestoneDate] = useState('')

  useEffect(() => {
    setMissionDraft(project.missionStatement ?? '')
    setIsEditingMission(!project.missionStatement)
  }, [project.missionStatement])

  const longView = useMemo(
    () => timeline.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [timeline]
  )

  const recentWins = useMemo(() => completedPriorities.slice(0, 3), [completedPriorities])

  const handleMissionSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = missionDraft.trim()
    onUpdateMission(value ? value : null)
    setIsEditingMission(false)
  }

  const handleMilestoneSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!milestoneText.trim()) return
    onAddMilestone({
      text: milestoneText.trim(),
      date: milestoneDate ? milestoneDate : undefined,
    })
    setMilestoneText('')
    setMilestoneDate('')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-coral/60 via-orange-500/60 to-orange-600/60 text-white">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                North Star
              </p>
              <h2 className="text-xl font-semibold text-white">Commit to Direction</h2>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
            {isEditingMission ? (
              <form className="space-y-3" onSubmit={handleMissionSubmit}>
                <label className="text-xs font-medium uppercase tracking-[0.2em] text-white/40">
                  Mission Statement
                </label>
                <textarea
                  value={missionDraft}
                  onChange={(event) => setMissionDraft(event.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white placeholder:text-white/40 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
                  placeholder="Describe the mission this project refuses to compromise on."
                />
                <div className="flex items-center justify-end gap-2">
                  {!!project.missionStatement && (
                    <button
                      type="button"
                      onClick={() => {
                        setMissionDraft(project.missionStatement ?? '')
                        setIsEditingMission(false)
                      }}
                      className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="rounded-full bg-gradient-to-br from-coral via-orange-500 to-orange-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-coral/40 transition-transform hover:scale-[1.02]"
                  >
                    Save Mission
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-white/80 leading-relaxed">{project.missionStatement}</p>
                <button
                  onClick={() => setIsEditingMission(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Refresh Mission
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                  Horizon Map
                </p>
                <h2 className="text-xl font-semibold text-white">Milestones Ahead</h2>
              </div>
            </div>
          </div>

          <form onSubmit={handleMilestoneSubmit} className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 lg:grid-cols-[minmax(0,1fr)_160px_auto]">
            <input
              value={milestoneText}
              onChange={(event) => setMilestoneText(event.target.value)}
              placeholder="Name the next peak on your horizon"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
            />
            <input
              value={milestoneDate}
              onChange={(event) => setMilestoneDate(event.target.value)}
              type="date"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-coral/40 transition-transform hover:scale-[1.02]"
            >
              Add Milestone
            </button>
          </form>

          <ol className="mt-6 space-y-3">
            {longView.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-white/10 bg-black/10 p-6 text-sm text-white/40">
                No milestones yet. Start plotting the storyline of your launch.
              </li>
            ) : (
              longView.map((entry) => (
                <li
                  key={entry.id}
                  className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-5"
                >
                  <div className="absolute inset-0 rounded-2xl border border-white/5" />
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <time className="text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
                        {entry.date}
                      </time>
                      <p className="mt-2 text-sm font-medium text-white/90 leading-relaxed">
                        {entry.text}
                      </p>
                    </div>
                    <Target className="h-5 w-5 text-coral/70" />
                  </div>
                </li>
              ))
            )}
          </ol>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Momentum
              </p>
              <h2 className="text-xl font-semibold text-white">Recent Commit Wins</h2>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {recentWins.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-5 text-xs text-white/50">
                Complete priorities to see a streak of wins here.
              </div>
            ) : (
              recentWins.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/10 p-4 text-sm text-white/80"
                >
                  <p className="font-medium text-white">{item.text}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-emerald-400/80">
                    {new Date(item.completedAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <aside className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
        <h3 className="px-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/40">
          Commit Queue
        </h3>
        <p className="px-2 text-xs text-white/60">
          Drag, prioritize, and mark what stays non-negotiable for this mission.
        </p>
        <div className="mt-4">
          <PriorityTodoPanel
            items={priorities}
            completedItems={completedPriorities}
            onAdd={onAddPriority}
            onDelete={onDeletePriority}
            onMove={onMovePriority}
            onComplete={onCompletePriority}
            priorityLabel="Commit queue"
            todoLabel="Support work"
          />
        </div>
      </aside>
    </div>
  )
}
