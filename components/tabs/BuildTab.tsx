"use client"

import { useMemo, useState } from 'react'
import { Code2, Rocket, Wrench } from 'lucide-react'
import type { Layer, Project, TaskItem, TimelineItem, Tool } from '@/components/types'
import StackTab from './StackTab'

interface BuildTabProps {
  project: Project
  tasks: TaskItem[]
  timeline: TimelineItem[]
  stack: Layer[]
  onAddTask: (title: string) => void
  onToggleTask: (id: string) => void
  onAddTimelineItem: (payload: { text: string; date?: string }) => void
  onAddLayer: (name: string, color: string, emoji?: string) => void
  onAddTool: (layerId: string, tool: Tool) => void
  onToggleConnection: (layerId: string, toolId: string) => void
  onUpdateWebsite: (websiteUrl: string | null) => void
  onRemoveTool: (layerId: string, toolId: string) => void
  isUpdatingWebsite?: boolean
  isRemovingTool?: boolean
  showStackManager: boolean
  onToggleStackManager: () => void
}

export default function BuildTab({
  project,
  tasks,
  timeline,
  stack,
  onAddTask,
  onToggleTask,
  onAddTimelineItem,
  onAddLayer,
  onAddTool,
  onToggleConnection,
  onUpdateWebsite,
  onRemoveTool,
  isUpdatingWebsite,
  isRemovingTool,
  showStackManager,
  onToggleStackManager,
}: BuildTabProps) {
  const [taskDraft, setTaskDraft] = useState('')
  const [timelineText, setTimelineText] = useState('')
  const [timelineDate, setTimelineDate] = useState('')

  const inProgressTasks = useMemo(() => tasks.filter((task) => !task.done), [tasks])
  const completedTasks = useMemo(() => tasks.filter((task) => task.done).slice(0, 3), [tasks])
  const recentTimeline = useMemo(() => timeline.slice(0, 6), [timeline])

  const connectedTools = useMemo(
    () =>
      stack.flatMap((layer) =>
        layer.tools.filter((tool) => tool.connected).map((tool) => ({ ...tool, layer: layer.name }))
      ),
    [stack]
  )

  const handleTaskSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!taskDraft.trim()) return
    onAddTask(taskDraft.trim())
    setTaskDraft('')
  }

  const handleTimelineSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!timelineText.trim()) return
    onAddTimelineItem({
      text: timelineText.trim(),
      date: timelineDate ? timelineDate : undefined,
    })
    setTimelineText('')
    setTimelineDate('')
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 text-white">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Ship Queue
              </p>
              <h2 className="text-xl font-semibold text-white">
                What is shipping next for {project.name}?
              </h2>
            </div>
          </div>
        </div>

        <form onSubmit={handleTaskSubmit} className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:flex-row">
          <input
            value={taskDraft}
            onChange={(event) => setTaskDraft(event.target.value)}
            placeholder="Sketch the next build step"
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-coral/40 transition-transform hover:scale-[1.02]"
          >
            Add Ship Task
          </button>
        </form>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Active Builds
            </p>
            <ul className="mt-3 space-y-2">
              {inProgressTasks.length === 0 ? (
                <li className="rounded-xl border border-dashed border-white/10 bg-black/20 p-4 text-xs text-white/50">
                  Nothing in the oven. Add a ship task to heat things up.
                </li>
              ) : (
                inProgressTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-3"
                  >
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-1 flex h-4 w-4 items-center justify-center rounded border border-white/30 bg-transparent transition-colors hover:border-coral hover:bg-coral/20"
                      type="button"
                    >
                      <span className="sr-only">Complete task</span>
                    </button>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white/90">{task.title}</p>
                      {task.due && (
                        <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                          Due {task.due}
                        </p>
                      )}
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Recently Shipped
            </p>
            <ul className="mt-3 space-y-2">
              {completedTasks.length === 0 ? (
                <li className="rounded-xl border border-dashed border-white/10 bg-black/20 p-4 text-xs text-white/50">
                  Complete tasks to celebrate fresh launches here.
                </li>
              ) : (
                completedTasks.map((task) => (
                  <li
                    key={task.id}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-white/80"
                  >
                    <p className="font-semibold text-white">{task.title}</p>
                    {task.completedAt && (
                      <p className="text-xs uppercase tracking-[0.18em] text-emerald-300/80">
                        {new Date(task.completedAt).toLocaleDateString()}
                      </p>
                    )}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Build Journal
            </p>
            <h2 className="text-xl font-semibold text-white">Version log & breakthroughs</h2>
          </div>
        </div>

        <form
          onSubmit={handleTimelineSubmit}
          className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 lg:grid-cols-[minmax(0,1fr)_160px_auto]"
        >
          <input
            value={timelineText}
            onChange={(event) => setTimelineText(event.target.value)}
            placeholder="Document the update you just shipped"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
          />
          <input
            value={timelineDate}
            onChange={(event) => setTimelineDate(event.target.value)}
            type="date"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/60"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-coral/40 transition-transform hover:scale-[1.02]"
          >
            Log Update
          </button>
        </form>

        <ol className="mt-6 space-y-3">
          {recentTimeline.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-white/10 bg-black/10 p-6 text-sm text-white/40">
              No build journal entries yet. Capture your first shipping moment above.
            </li>
          ) : (
            recentTimeline.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-4"
              >
                <div className="mt-1 h-2 w-2 rounded-full bg-coral" />
                <div className="flex-1">
                  <time className="text-xs uppercase tracking-[0.2em] text-white/40">
                    {entry.date}
                  </time>
                  <p className="mt-2 text-sm font-medium text-white/90 leading-relaxed">{entry.text}</p>
                </div>
              </li>
            ))
          )}
        </ol>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Tool Stack
            </p>
            <h2 className="text-xl font-semibold text-white">Systems supporting this build</h2>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {connectedTools.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-5 text-xs text-white/50">
              No connected tools yet. Tag tools inside the Stack tab to see them here.
            </div>
          ) : (
            connectedTools.map((tool) => (
              <div
                key={`${tool.id}-${tool.layer}`}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80"
              >
                <p className="font-semibold text-white">{tool.name}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-white/40">Layer: {tool.layer}</p>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Stack Manager
              </p>
              <h2 className="text-xl font-semibold text-white">Tune the tools that power your build</h2>
            </div>
          </div>
          <button
            onClick={onToggleStackManager}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10"
            type="button"
          >
            {showStackManager ? 'Hide stack' : 'Open stack'}
          </button>
        </div>
        {showStackManager && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
            <StackTab
              layers={stack}
              websiteUrl={project.websiteUrl}
              isUpdatingWebsite={isUpdatingWebsite}
              isRemovingTool={isRemovingTool}
              onAddLayer={onAddLayer}
              onAddTool={onAddTool}
              onToggleConnection={onToggleConnection}
              onUpdateWebsite={onUpdateWebsite}
              onRemoveTool={onRemoveTool}
            />
          </div>
        )}
      </section>
    </div>
  )
}
