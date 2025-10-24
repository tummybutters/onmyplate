"use client"
import { useState } from 'react'
import Link from 'next/link'
import { Home } from 'lucide-react'
import { Project, Tool } from './types'
import DirectionTab from './tabs/DirectionTab'
import BuildTab from './tabs/BuildTab'
import LearnTab from './tabs/LearnTab'
import FinanceTab from './tabs/FinanceTab'
import QuickActions, { QuickLink } from './QuickActions'
import { Globe, Github, Bot, Mail, MessagesSquare, MessageSquare } from 'lucide-react'
import { useUpdateProject } from '@/lib/hooks/useProjects'
import {
  useAddTimelineItem,
  useAddTask,
  useToggleTask,
  useAddNote,
  useAddPriorityItem,
  useUpdatePriorityItem,
  useDeletePriorityItem,
  useCompletePriority,
  useAddLayer,
  useAddToolToLayer,
  useToggleToolConnection,
  useRemoveToolFromLayer,
} from '@/lib/hooks/useProjectMutations'
import {
  useAddWishlistItem,
  useDeleteWishlistItem,
  useAddRecurringCost,
  useDeleteRecurringCost,
  useReorderWishlist,
} from '@/lib/hooks/useFinance'

type TabKey = 'Direction' | 'Build' | 'Learn' | 'Finance'

const TAB_META: Array<{ key: TabKey; label: string; verb: string }> = [
  { key: 'Direction', label: 'Direction', verb: 'Commit' },
  { key: 'Build', label: 'Build', verb: 'Ship' },
  { key: 'Learn', label: 'Learn', verb: 'Synthesize' },
  { key: 'Finance', label: 'Finance', verb: 'Afford' },
]

export default function ProjectDashboard({ project }: { project: Project }) {
  const [tab, setTab] = useState<TabKey>('Direction')
  const [showStackManager, setShowStackManager] = useState(false)

  // Mutations
  const addTimelineMutation = useAddTimelineItem()
  const addTaskMutation = useAddTask()
  const toggleTaskMutation = useToggleTask()
  const addNoteMutation = useAddNote()
  const addPriorityMutation = useAddPriorityItem()
  const updatePriorityMutation = useUpdatePriorityItem()
  const deletePriorityMutation = useDeletePriorityItem()
  const completePriorityMutation = useCompletePriority()
  const addLayerMutation = useAddLayer()
  const addToolMutation = useAddToolToLayer()
  const toggleToolMutation = useToggleToolConnection()
  const removeToolMutation = useRemoveToolFromLayer()
  const updateProjectMutation = useUpdateProject()
  const addWishlistMutation = useAddWishlistItem()
  const deleteWishlistMutation = useDeleteWishlistItem()
  const addRecurringCostMutation = useAddRecurringCost()
  const deleteRecurringCostMutation = useDeleteRecurringCost()
  const reorderWishlistMutation = useReorderWishlist()

  function addTask(title: string) {
    addTaskMutation.mutate({ projectId: project.id, title })
  }
  
  function toggleTask(id: string) {
    const task = project.tasks.find(t => t.id === id)
    if (task) {
      toggleTaskMutation.mutate({ id, done: !task.done })
    }
  }
  
  function addNote(text: string) {
    addNoteMutation.mutate({ projectId: project.id, text })
  }
  
  function addTimelineEntry({ text, date }: { text: string; date?: string }) {
    const resolvedDate = date ?? new Date().toISOString().slice(0, 10)
    addTimelineMutation.mutate({
      projectId: project.id,
      text,
      date: resolvedDate,
    })
  }

  function addPriorityItem(text: string, type: 'priority' | 'todo') {
    addPriorityMutation.mutate({ projectId: project.id, text, type })
  }

  function deletePriorityItem(id: string) {
    deletePriorityMutation.mutate(id)
  }

  function movePriorityItem(id: string, newType: 'priority' | 'todo', newOrder: number) {
    updatePriorityMutation.mutate({
      id,
      updates: { type: newType, order_index: newOrder }
    })
  }

  function addLayer(name: string, color: string, emoji?: string) {
    addLayerMutation.mutate({ projectId: project.id, name, color, emoji })
  }

  function addToolToLayer(layerId: string, tool: Tool) {
    addToolMutation.mutate({ layerId, toolId: tool.id, connected: false })
  }

  function toggleToolConnection(layerId: string, toolId: string) {
    const layer = project.stack.find(l => l.id === layerId)
    const tool = layer?.tools.find(t => t.id === toolId)
    if (tool) {
      toggleToolMutation.mutate({ layerId, toolId, connected: !tool.connected })
    }
  }

  function updateWebsite(url: string | null) {
    updateProjectMutation.mutate({
      id: project.id,
      updates: { websiteUrl: url },
    })
  }

  function updateMissionStatement(mission: string | null) {
    updateProjectMutation.mutate({
      id: project.id,
      updates: { missionStatement: mission },
    })
  }

  function removeTool(layerId: string, toolId: string) {
    removeToolMutation.mutate({ layerId, toolId })
  }

  async function addWishlistItem(payload: {
    title: string
    url?: string
    price: number
  }) {
    await addWishlistMutation.mutateAsync({ projectId: project.id, ...payload })
  }

  function deleteWishlistItem(id: string) {
    deleteWishlistMutation.mutate(id)
  }

  async function addRecurringCost(payload: {
    name: string
    amount: number
    startDate?: string
  }) {
    await addRecurringCostMutation.mutateAsync({ projectId: project.id, ...payload })
  }

  function deleteRecurringCost(id: string) {
    deleteRecurringCostMutation.mutate(id)
  }

  function reorderWishlist(orderedIds: string[]) {
    if (orderedIds.length === 0) return
    reorderWishlistMutation.mutate({ projectId: project.id, orderedIds })
  }

  function completePriority(id: string) {
    const item = project.priorities.find(i => i.id === id && i.type === 'priority')
    if (!item) return
    
    completePriorityMutation.mutate({
      projectId: project.id,
      priorityId: id,
      text: item.text,
      originalOrder: item.order
    })
  }

  // Get all connected tools from all layers for header display
  const connectedTools = project.stack.flatMap(layer => 
    layer.tools.filter(tool => tool.connected).map(tool => tool.name)
  ).slice(0, 5) // Limit to 5 for display

  // Derive default quick links (placeholder icons/links). In future, fetch per-project config
  const quickLinks: QuickLink[] = [
    { id: 'openai', label: 'OpenAI', url: 'https://chat.openai.com', icon: <Bot className="h-5 w-5" /> },
    { id: 'claude', label: 'Claude', url: 'https://claude.ai', icon: <MessagesSquare className="h-5 w-5" /> },
    { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com', icon: <MessageSquare className="h-5 w-5" /> },
    { id: 'github', label: 'GitHub', url: 'https://github.com', icon: <Github className="h-5 w-5" /> },
    { id: 'mailchimp', label: 'Mailchimp', url: 'https://mailchimp.com', icon: <Mail className="h-5 w-5" /> },
    { id: 'site', label: 'Site', url: 'https://example.com', icon: <Globe className="h-5 w-5" /> },
  ]

  return (
    <div className="flex-1 min-w-0 p-3 md:p-6 flex gap-4">
      {/* Left Quick Actions rail */}
      <div className="hidden xl:block w-60 flex-shrink-0">
        <QuickActions links={quickLinks} />
      </div>
      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="atlas-card p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-white/10">
          <div className="flex-1">
            <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight" style={{ fontWeight: 900 }}>
              {project.name}
            </h1>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-sm px-3 py-1 rounded-full bg-white/10 text-white/80 font-medium">{project.status}</span>
              {connectedTools.length > 0 && (
                <div className="flex items-center gap-1.5 text-white/70">
                  {connectedTools.map(t => (
                    <span key={t} className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-[10px] font-medium">{t.slice(0,2)}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center justify-end">
            <Link href="/home" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10 transition-smooth font-medium">
              <Home className="h-4 w-4" /> Home
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex items-center gap-1.5 md:gap-2 pb-2 pt-1 overflow-x-auto scrollbar-hide">
          {TAB_META.map(({ key, label, verb }) => {
            const isActive = tab === key
            return (
              <button
                key={key}
                onClick={() => {
                  setTab(key)
                  if (key !== 'Build') {
                    setShowStackManager(false)
                  }
                }}
                className={`
                  tab-button relative px-4 md:px-5 py-2 md:py-2.5 rounded-2xl text-left text-xs md:text-sm font-semibold whitespace-nowrap
                  transition-all duration-300 ease-smooth
                  ${isActive
                    ? 'bg-gradient-to-br from-coral via-orange-500 to-orange-600 text-white shadow-lg shadow-coral/40 scale-105'
                    : 'text-white/70 hover:text-white/95 hover:bg-white/5 hover:scale-[1.02] border border-white/10 hover:border-coral/30 hover:shadow-md hover:shadow-coral/10'}
                `}
                style={{
                  transform: isActive ? 'translateY(-2px)' : 'translateY(0)',
                  outline: 'none',
                  border: isActive ? 'none' : undefined,
                }}
              >
                <span className="relative z-10 flex flex-col">
                  <span className="text-sm font-bold tracking-tight">{label}</span>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-white/70">{verb}</span>
                </span>
                {isActive && (
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-coral/20 to-orange-600/20 blur-md -z-10" />
                )}
              </button>
            )
          })}
        </div>

        {/* Body */}
        <div className="mt-4">
          {tab === 'Direction' && (
            <DirectionTab
              project={project}
              onUpdateMission={updateMissionStatement}
              onAddMilestone={addTimelineEntry}
              priorities={project.priorities || []}
              completedPriorities={project.completedPriorities || []}
              timeline={project.timeline || []}
              onAddPriority={addPriorityItem}
              onDeletePriority={deletePriorityItem}
              onMovePriority={movePriorityItem}
              onCompletePriority={completePriority}
            />
          )}
          {tab === 'Build' && (
            <BuildTab
              project={project}
              tasks={project.tasks || []}
              timeline={project.timeline || []}
              stack={project.stack || []}
              onAddTask={addTask}
              onToggleTask={toggleTask}
              onAddTimelineItem={addTimelineEntry}
              onAddLayer={addLayer}
              onAddTool={addToolToLayer}
              onToggleConnection={toggleToolConnection}
              onUpdateWebsite={updateWebsite}
              onRemoveTool={removeTool}
              isUpdatingWebsite={updateProjectMutation.isPending}
              isRemovingTool={removeToolMutation.isPending}
              showStackManager={showStackManager}
              onToggleStackManager={() => setShowStackManager((prev) => !prev)}
            />
          )}
          {tab === 'Learn' && (
            <LearnTab
              notes={project.notes || []}
              onAddNote={addNote}
            />
          )}
          {tab === 'Finance' && (
            <FinanceTab
              project={project}
              wishlist={project.wishlist || []}
              recurringCosts={project.recurringCosts || []}
              onAddWishlistItem={addWishlistItem}
              onDeleteWishlistItem={deleteWishlistItem}
              onAddRecurringCost={addRecurringCost}
              onDeleteRecurringCost={deleteRecurringCost}
              onReorderWishlist={reorderWishlist}
              isSavingWishlist={addWishlistMutation.isPending}
              isSavingRecurring={addRecurringCostMutation.isPending}
              isReorderingWishlist={reorderWishlistMutation.isPending}
            />
          )}
        </div>
        </div>
      </div>
    </div>
  )
}
