"use client"
import { useMemo } from 'react'
import { Project } from '@/components/types'

type DayActivity = { label: string; count: number }

function CardShell({ title, live }: { title: string; live?: boolean }) {
  return (
    <div className="group relative rounded-xl bg-slate-950 p-4 shadow-2xl transition-all duration-300 hover:scale-[1.01] hover:shadow-indigo-500/20">
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20 blur-sm transition-opacity duration-300 group-hover:opacity-30" />
      <div className="absolute inset-px rounded-[11px] bg-slate-950" />
      <div className="relative">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {live ? (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Live
            </span>
          ) : null}
        </div>
        {/* slot via children */}
      </div>
    </div>
  )
}

export function LastUpdatedActivityCard({ projects }: { projects: Project[] }) {
  // Build a last-7-days histogram of projects touched by timeline/latest task completion
  const data: DayActivity[] = useMemo(() => {
    const days: Record<string, number> = {}
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      days[key] = 0
    }

    // A project counts as "touched" if timeline entry or completed task matches that day
    projects.forEach(p => {
      const touchedSet = new Set<string>()
      p.timeline?.forEach(t => {
        if (t.date in days) touchedSet.add(t.date)
      })
      p.tasks?.forEach(t => {
        if (t.completedAt && t.completedAt.slice(0, 10) in days) touchedSet.add(t.completedAt.slice(0, 10))
      })
      touchedSet.forEach(k => { days[k] += 1 })
    })

    return Object.entries(days).map(([k, v]) => ({ label: k.slice(5), count: v }))
  }, [projects])

  const max = Math.max(1, ...data.map(d => d.count))

  return (
    <div className="group relative rounded-xl bg-slate-950 p-4 shadow-2xl transition-all duration-300 hover:scale-[1.01] hover:shadow-indigo-500/20">
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20 blur-sm transition-opacity duration-300 group-hover:opacity-30" />
      <div className="absolute inset-px rounded-[11px] bg-slate-950" />
      <div className="relative">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500" />
            <h3 className="text-sm font-semibold text-white">Last Updated Activity</h3>
          </div>
          <span className="text-xs text-slate-400">Last 7 days</span>
        </div>

        <div className="mb-2 h-24 w-full overflow-hidden rounded-lg bg-slate-900/50 p-3">
          <div className="flex h-full w-full items-end justify-between gap-1">
            {data.map((d, i) => (
              <div key={i} className="w-3 rounded-sm bg-indigo-500/30" style={{ height: `${(d.count / max) * 95 + 5}%` }}>
                <div className="w-full rounded-sm bg-indigo-500" style={{ height: `${(d.count / max) * 85 + 10}%` }} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">{data.map(d => d.count).reduce((a, b) => a + b, 0)} touches • {data.length} days</span>
        </div>
      </div>
    </div>
  )
}

export function TasksCompletedCard({ projects }: { projects: Project[] }) {
  // Weekly stacked bars by project color
  const weekly = useMemo(() => {
    // Collect this week's tasks by day for each project
    const start = new Date()
    start.setDate(start.getDate() - 6)
    const days: string[] = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d.toISOString().slice(0, 10)
    })

    return days.map(day => {
      const series: { color: string; count: number }[] = []
      projects.forEach(p => {
        const color = p.color || '#ef4444'
        const count = p.tasks?.filter(t => t.completedAt?.slice(0, 10) === day).length || 0
        if (count > 0) series.push({ color, count })
      })
      return { day: day.slice(5), series }
    })
  }, [projects])

  const dayMax = Math.max(1, ...weekly.map(d => d.series.reduce((a, s) => a + s.count, 0)))

  return (
    <div className="group relative rounded-xl bg-slate-950 p-4 shadow-2xl transition-all duration-300 hover:scale-[1.01] hover:shadow-indigo-500/20">
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20 blur-sm transition-opacity duration-300 group-hover:opacity-30" />
      <div className="absolute inset-px rounded-[11px] bg-slate-950" />
      <div className="relative">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500" />
            <h3 className="text-sm font-semibold text-white">Tasks Completed</h3>
          </div>
          <span className="text-xs text-slate-400">This week</span>
        </div>

        <div className="mb-2 h-24 w-full overflow-hidden rounded-lg bg-slate-900/50 p-3">
          <div className="flex h-full w-full items-end justify-between gap-1">
            {weekly.map((d, i) => {
              const total = d.series.reduce((a, s) => a + s.count, 0)
              const height = (total / dayMax) * 95 + 5
              return (
                <div key={i} className="w-4 rounded-sm bg-white/10" style={{ height: `${height}%` }}>
                  <div className="flex h-full w-full flex-col justify-end rounded-sm overflow-hidden">
                    {d.series.map((s, j) => (
                      <div key={j} style={{ height: `${(s.count / total) * 100}%`, backgroundColor: s.color }} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Stacked by project</span>
        </div>
      </div>
    </div>
  )
}

export default function ProjectActivityCards({ projects = [] }: { projects?: Project[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <LastUpdatedActivityCard projects={projects} />
      <TasksCompletedCard projects={projects} />
    </div>
  )
}


