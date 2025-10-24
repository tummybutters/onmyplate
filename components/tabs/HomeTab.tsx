"use client"
import { Project, PriorityItem } from '../types'
import { useState } from 'react'
import { Plus, ArrowRight, CheckCircle2, GripVertical } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface HomeTabProps {
  project: Project
  onAddUpdate: () => void
  onAddNote: (text: string) => void
  onCompletePriority: (id: string) => void
  onSwitchTab: (tab: 'Stack') => void
}

export default function HomeTab({ project, onAddUpdate, onAddNote, onCompletePriority, onSwitchTab }: HomeTabProps) {
  const [noteInput, setNoteInput] = useState('')
  const [completingId, setCompletingId] = useState<string | null>(null)

  // Get top 3 priorities
  const priorityItems = (project.priorities || [])
    .filter(i => i.type === 'priority')
    .sort((a, b) => a.order - b.order)
    .slice(0, 3)

  // Calculate progress percentage
  const totalPriorities = (project.priorities || []).filter(i => i.type === 'priority').length
  const completedPriorities = (project.completedPriorities || []).length
  const progressPercent = totalPriorities + completedPriorities > 0 
    ? Math.round((completedPriorities / (totalPriorities + completedPriorities)) * 100)
    : 0

  // Get connected tools
  const connectedTools = project.stack.flatMap(layer => 
    layer.tools.filter(tool => tool.connected)
  )

  // Recent timeline items
  const recentTimeline = project.timeline.slice(0, 4)

  // Recent notes
  const recentNotes = project.notes.slice(0, 4)

  // Stats
  const thisWeekCompletions = (project.completedPriorities || []).filter(item => {
    const completedDate = new Date(item.completedAt)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return completedDate >= weekAgo
  }).length

  const handleCompletePriority = async (id: string) => {
    setCompletingId(id)
    
    // Wait for animation
    await new Promise(resolve => setTimeout(resolve, 2850))
    
    onCompletePriority(id)
    setCompletingId(null)
  }

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (noteInput.trim()) {
      onAddNote(noteInput.trim())
      setNoteInput('')
    }
  }

  const renderPriorityItem = (item: PriorityItem, index: number) => {
    const isCompleting = completingId === item.id

    if (isCompleting) {
      return (
        <motion.div
          key={item.id}
          layout
          initial={{ scale: 1, opacity: 1 }}
          animate={{
            scale: [1, 0.97, 0.97, 0.97, 0.97],
            opacity: [1, 1, 1, 1, 0],
          }}
          exit={{
            opacity: 0,
            height: 0,
            marginBottom: 0,
            transition: { duration: 0.3, ease: "easeOut" }
          }}
          transition={{
            duration: 2.8,
            times: [0, 0.07, 0.36, 0.71, 1],
            ease: "easeInOut",
          }}
          className="relative"
        >
          <div className="group flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-coral text-white text-sm font-bold">
              {index + 1}
            </div>
            <motion.div 
              className="flex-1 flex items-start gap-3 p-4 rounded-xl border overflow-hidden relative"
              style={{ willChange: 'background-color, border-color, box-shadow, clip-path' }}
              animate={{
                backgroundColor: [
                  'rgba(255, 88, 88, 0.1)',
                  'rgba(255, 88, 88, 0.1)',
                  'rgba(16, 185, 129, 0.25)',
                  'rgba(5, 150, 105, 0.35)',
                  'rgba(5, 150, 105, 0.35)'
                ],
                borderColor: [
                  'rgba(255, 88, 88, 0.3)',
                  'rgba(255, 88, 88, 0.3)',
                  'rgba(16, 185, 129, 0.5)',
                  'rgba(5, 150, 105, 0.6)',
                  'rgba(5, 150, 105, 0.6)'
                ],
                boxShadow: [
                  '0 0 0 rgba(16, 185, 129, 0)',
                  '0 0 0 rgba(16, 185, 129, 0)',
                  '0 0 25px rgba(16, 185, 129, 0.3)',
                  '0 0 35px rgba(16, 185, 129, 0.4)',
                  '0 0 35px rgba(16, 185, 129, 0.4)'
                ],
                clipPath: [
                  'inset(0% 0% 0% 0%)',
                  'inset(0% 0% 0% 0%)',
                  'inset(0% 0% 0% 0%)',
                  'inset(0% 0% 30% 0%)',
                  'inset(0% 0% 100% 0%)'
                ]
              }}
              transition={{
                duration: 2.8,
                times: [0, 0.07, 0.36, 0.71, 1],
                ease: "easeInOut"
              }}
            >
              {/* Emerald gradient wave */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-t from-emerald-500 via-emerald-600 to-transparent opacity-80"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ 
                  y: ['100%', '100%', '-50%', '-100%'],
                  opacity: [0, 0.8, 0.8, 0]
                }}
                transition={{
                  duration: 2.8,
                  times: [0, 0.07, 0.5, 1],
                  ease: "easeOut"
                }}
              />
              
              <p className="flex-1 text-base relative z-10 text-white font-medium">
                {item.text}
              </p>
            </motion.div>
          </div>
        </motion.div>
      )
    }

    return (
      <motion.div
        key={item.id}
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ 
          layout: { type: "spring", stiffness: 400, damping: 35 }
        }}
        className="group flex items-start gap-3"
      >
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-coral text-white text-sm font-bold">
          {index + 1}
        </div>
        <div className="flex-1 flex items-start gap-3 p-4 rounded-xl border bg-gradient-to-br from-coral/10 to-orange-500/10 border-coral/30 hover:border-coral/50 shadow-sm hover:shadow-coral/20 transition-all">
          <p className="flex-1 text-base text-white font-medium">
            {item.text}
          </p>
          <button
            onClick={() => handleCompletePriority(item.id)}
            className="opacity-0 group-hover:opacity-100 transition-all p-1.5 hover:bg-emerald-500/20 rounded-lg"
          >
            <CheckCircle2 className="h-5 w-5 text-white/40 hover:text-emerald-500 transition-colors" />
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Ambient Dimming Overlay */}
      <AnimatePresence>
        {completingId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/20 pointer-events-none z-40"
          />
        )}
      </AnimatePresence>

      {/* Focus Section */}
      <div className="relative">
        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          Your Focus Today
        </h2>
        
        <div className="space-y-3">
          <AnimatePresence mode="sync">
            {priorityItems.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-12 rounded-2xl border-2 border-dashed border-white/10 text-center"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.05, 1],
                    opacity: [0.5, 0.8, 0.5]
                  }}
                  transition={{ 
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="text-white/40 text-lg"
                >
                  You've cleared your priorities for now — breathe.
                </motion.div>
              </motion.div>
            ) : (
              priorityItems.map((item, index) => renderPriorityItem(item, index))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Two Column Layout: Timeline + Stack */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Progress / Timeline Snapshot */}
        <div className="atlas-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="text-lg">📅</span>
              Recent Updates
            </h3>
            <button
              onClick={onAddUpdate}
              className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all"
            >
              <Plus className="inline h-3 w-3 mr-1" />
              Log Update
            </button>
          </div>
          
          <div className="space-y-3">
            {recentTimeline.length === 0 ? (
              <p className="text-sm text-white/40 text-center py-8">No updates yet</p>
            ) : (
              recentTimeline.map(item => (
                <div key={item.id} className="flex gap-3 text-sm">
                  <span className="text-white/40 text-xs mt-0.5 whitespace-nowrap">{item.date}</span>
                  <p className="text-white/70">{item.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stack Preview */}
        <div className="atlas-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="text-lg">🧰</span>
              Stack
            </h3>
            <button
              onClick={() => onSwitchTab('Stack')}
              className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all"
            >
              View Full Stack
              <ArrowRight className="inline h-3 w-3 ml-1" />
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {connectedTools.length === 0 ? (
              <p className="text-sm text-white/40 text-center py-8 w-full">No tools connected yet</p>
            ) : (
              connectedTools.map(tool => (
                <div
                  key={tool.id}
                  className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white/80 text-xs font-medium hover:bg-white/15 transition-all"
                >
                  {tool.name}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Notes / Ideas Board */}
      <div className="atlas-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-lg">💭</span>
            Ideas Taking Shape
          </h3>
        </div>
        
        <div className="space-y-3 mb-4">
          {recentNotes.length === 0 ? (
            <p className="text-sm text-white/40 text-center py-8">No notes yet — start capturing ideas</p>
          ) : (
            recentNotes.map(note => (
              <div key={note.id} className="p-3 rounded-lg bg-white/5 border border-white/10">
                <p className="text-sm text-white/80">{note.text}</p>
                <span className="text-xs text-white/30 mt-2 block">{note.createdAt}</span>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Capture a quick idea..."
            className="flex-1 rounded-lg border border-white/10 bg-white/5 text-white text-sm placeholder:text-white/40 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-coral/50 focus:border-coral/50 transition-all"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-coral/90 hover:bg-coral text-white text-sm font-medium transition-all"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Project Snapshot Footer */}
      <div className="flex items-center justify-center gap-8 p-6 rounded-xl border border-white/10 bg-white/5">
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{thisWeekCompletions}</div>
          <div className="text-xs text-white/50 mt-1">Priorities complete this week</div>
        </div>
        <div className="h-12 w-px bg-white/10" />
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{connectedTools.length}</div>
          <div className="text-xs text-white/50 mt-1">Tools connected</div>
        </div>
        <div className="h-12 w-px bg-white/10" />
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{project.timeline.length}</div>
          <div className="text-xs text-white/50 mt-1">Updates logged</div>
        </div>
      </div>
    </div>
  )
}
