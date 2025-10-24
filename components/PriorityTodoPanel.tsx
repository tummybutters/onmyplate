"use client"
import { PriorityItem, CompletedPriorityItem } from './types'
import { useState } from 'react'
import { X, GripVertical, CheckCircle2, ChevronDown, ChevronUp, Flame, ListTodo } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface PriorityTodoPanelProps {
  items: PriorityItem[]
  completedItems: CompletedPriorityItem[]
  onAdd: (text: string, type: 'priority' | 'todo') => void
  onDelete: (id: string) => void
  onMove: (id: string, newType: 'priority' | 'todo', newOrder: number) => void
  onComplete: (id: string) => void
  priorityLabel?: string
  todoLabel?: string
}

export default function PriorityTodoPanel({
  items,
  completedItems,
  onAdd,
  onDelete,
  onMove,
  onComplete,
  priorityLabel = 'Priorities',
  todoLabel = 'To-Do',
}: PriorityTodoPanelProps) {
  const [input, setInput] = useState('')
  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dragOverType, setDragOverType] = useState<'priority' | 'todo' | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [completingId, setCompletingId] = useState<string | null>(null)
  const [highlightNextId, setHighlightNextId] = useState<string | null>(null)
  const [showCompletedList, setShowCompletedList] = useState(false)
  const [newItemType, setNewItemType] = useState<'priority' | 'todo'>('todo')

  const priorityItems = items.filter(i => i.type === 'priority').sort((a, b) => a.order - b.order)
  const todoItems = items.filter(i => i.type === 'todo').sort((a, b) => a.order - b.order)

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedItem(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, type: 'priority' | 'todo', index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverType(type)
    setDragOverIndex(index)
  }

  const handleDrop = (e: React.DragEvent, type: 'priority' | 'todo', index: number) => {
    e.preventDefault()
    if (draggedItem) {
      onMove(draggedItem, type, index)
    }
    setDraggedItem(null)
    setDragOverType(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverType(null)
    setDragOverIndex(null)
  }

  const handleComplete = async (id: string, index: number) => {
    setCompletingId(id)
    
    // Animation sequence (slower)
    await new Promise(resolve => setTimeout(resolve, 2800)) // Dissolve animation duration
    
    // Minimal pause before slide (50ms)
    await new Promise(resolve => setTimeout(resolve, 50))
    
    // Complete the item (triggers list reorganization)
    onComplete(id)
    setCompletingId(null)
    
    // Highlight next item
    if (priorityItems[index]) {
      setHighlightNextId(priorityItems[index].id)
      setTimeout(() => setHighlightNextId(null), 1200)
    }
  }

  const renderItem = (item: PriorityItem, index: number, isPriority: boolean) => {
    const isDragging = draggedItem === item.id
    const isDropTarget = dragOverType === item.type && dragOverIndex === index
    const isCompleting = completingId === item.id
    const isHighlighted = highlightNextId === item.id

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
            layout: { type: "spring", stiffness: 400, damping: 35 }
          }}
          className="relative"
        >
          <div className={`group flex items-start gap-2`}>
            {isPriority && (
              <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-coral text-white text-xs font-bold">
                {index + 1}
              </div>
            )}
            <motion.div 
              className="flex-1 flex items-start gap-2 p-3 rounded-lg border overflow-hidden relative"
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
              
              <GripVertical className={`h-4 w-4 mt-0.5 flex-shrink-0 relative z-10 ${isPriority ? 'text-coral/70' : 'text-white/40'}`} />
              <p 
                className="flex-1 text-sm relative z-10 text-white font-medium"
                style={{ 
                  transform: 'translateZ(0)',
                  backfaceVisibility: 'hidden',
                  WebkitFontSmoothing: 'antialiased'
                }}
              >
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
        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
        transition={{ 
          layout: {
            type: "spring", 
            stiffness: 400, 
            damping: 35,
            mass: 0.8
          },
          opacity: { duration: 0.2 },
          y: { duration: 0.3, ease: "easeOut" }
        }}
        draggable={!isCompleting}
        onDragStart={(e) => handleDragStart(e as any, item.id)}
        onDragOver={(e) => handleDragOver(e as any, item.type, index)}
        onDrop={(e) => handleDrop(e as any, item.type, index)}
        onDragEnd={handleDragEnd}
        className={`group flex items-start gap-2 ${!isCompleting && 'cursor-move'}
          ${isDragging ? 'opacity-40' : 'opacity-100'}`}
      >
        {isPriority && (
          <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-coral text-white text-xs font-bold">
            {index + 1}
          </div>
        )}
        <div className={`flex-1 flex items-start gap-2 p-3 rounded-lg border transition-all
          ${isDropTarget ? 'border-coral scale-105' : ''}
          ${isHighlighted ? 'shadow-lg shadow-emerald-500/30 border-emerald-500/50' : ''}
          ${isPriority 
            ? 'bg-gradient-to-br from-coral/10 to-orange-500/10 border-coral/30 hover:border-coral/50 shadow-sm hover:shadow-coral/20' 
            : 'bg-white/5 border-white/10 hover:border-white/20'
          }`}
        >
          <GripVertical className={`h-4 w-4 mt-0.5 flex-shrink-0 ${isPriority ? 'text-coral/70' : 'text-white/40'}`} />
          <p 
            className={`flex-1 text-sm ${isPriority ? 'text-white font-medium' : 'text-white/80'}`}
            style={{ 
              transition: 'none',
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
              WebkitFontSmoothing: 'antialiased'
            }}
          >
            {item.text}
          </p>
          <div className="flex items-center gap-1">
            {isPriority && (
              <button
                onClick={() => handleComplete(item.id, index)}
                className="opacity-0 group-hover:opacity-100 transition-all p-1 hover:bg-emerald-500/20 rounded"
              >
                <CheckCircle2 className="h-4 w-4 text-white/40 hover:text-emerald-500 transition-colors" />
              </button>
            )}
            <button
              onClick={() => onDelete(item.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded"
            >
              <X className="h-3 w-3 text-white/60 hover:text-white" />
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="w-full h-full flex flex-col relative">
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

      {/* Priority Section */}
      <div className="mb-6 relative z-10">
        <h3 className="text-sm font-semibold text-coral mb-3 flex items-center gap-2 uppercase tracking-[0.18em]">
          <div className="h-1.5 w-1.5 rounded-full bg-coral" />
          {priorityLabel}
        </h3>
        <motion.div layout className="space-y-2">
          {priorityItems.length === 0 ? (
            <div
              onDragOver={(e) => handleDragOver(e, 'priority', 0)}
              onDrop={(e) => handleDrop(e, 'priority', 0)}
              className="p-8 rounded-lg border-2 border-dashed border-coral/20 text-center"
            >
              <p className="text-xs text-white/40">Drag items here or add below</p>
            </div>
          ) : (
            <AnimatePresence mode="sync">
              {priorityItems.map((item, index) => renderItem(item, index, true))}
            </AnimatePresence>
          )}
        </motion.div>
      </div>

      {/* Todo Section */}
      <div className="flex-1 flex flex-col relative z-10">
        <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2 uppercase tracking-[0.18em]">
          <div className="h-1.5 w-1.5 rounded-full bg-white/30" />
          {todoLabel}
        </h3>
        <motion.div layout className="space-y-2 flex-1 overflow-y-auto">
          {todoItems.length === 0 ? (
            <div
              onDragOver={(e) => handleDragOver(e, 'todo', 0)}
              onDrop={(e) => handleDrop(e, 'todo', 0)}
              className="p-8 rounded-lg border-2 border-dashed border-white/10 text-center"
            >
              <p className="text-xs text-white/40">No items yet</p>
            </div>
          ) : (
            <AnimatePresence mode="sync">
              {todoItems.map((item, index) => renderItem(item, index, false))}
            </AnimatePresence>
          )}
        </motion.div>
      </div>

      {/* Completed Items Section - Always visible */}
      <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
        <button
          onClick={() => setShowCompletedList(!showCompletedList)}
          className="w-full flex items-center justify-between text-xs text-emerald-500/80 hover:text-emerald-500 transition-colors"
          disabled={completedItems.length === 0}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-3 w-3" />
            {completedItems.length > 0 
              ? `${completedItems.length} priorities completed`
              : 'No priorities completed yet'
            }
          </span>
          {completedItems.length > 0 && (
            showCompletedList ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
          )}
        </button>
        
        <AnimatePresence>
          {showCompletedList && completedItems.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                {completedItems.slice().reverse().map((item) => (
                  <div key={item.id} className="text-xs text-white/40 flex items-start gap-2 px-2 py-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500/50 flex-shrink-0 mt-0.5" />
                    <span className="line-through flex-1">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Item Form */}
      <div className="mt-6 pt-4 border-t border-white/10 relative z-10">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (input.trim()) {
              onAdd(input.trim(), newItemType)
              setInput('')
            }
          }}
          className="space-y-2"
        >
          <div>
            <span className="text-[10px] font-semibold tracking-[0.18em] text-white/30 uppercase block mb-2">
              Add Item As
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-white/10 bg-white/5">
              {[
                {
                  value: 'priority' as const,
                  label: 'Priority',
                  description: 'Must do',
                  icon: Flame,
                },
                {
                  value: 'todo' as const,
                  label: 'To-Do',
                  description: 'Next up',
                  icon: ListTodo,
                },
              ].map(({ value, label, description, icon: Icon }) => {
                const isActive = newItemType === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setNewItemType(value)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 border text-left transition-smooth ${
                      isActive
                        ? 'text-white bg-gradient-to-br from-coral/20 via-orange-500/20 to-orange-600/20 border-coral/40 shadow-lg shadow-coral/20'
                        : 'text-white/60 hover:text-white/80 border-white/10 hover:border-white/20 bg-transparent'
                    }`}
                    aria-pressed={isActive}
                  >
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${isActive ? 'border-white/40 bg-white/10' : 'border-white/10 bg-white/5'}`}>
                      <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-white/60'}`} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold">{label}</span>
                      <span className="text-[10px] uppercase tracking-[0.12em] opacity-60">
                        {description}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add new item..."
            className="w-full rounded-lg border border-white/10 bg-white/5 text-white text-sm placeholder:text-white/40 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-coral/50 focus:border-coral/50"
          />
          <button
            type="submit"
            className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-smooth ${
              newItemType === 'priority'
                ? 'bg-gradient-to-r from-coral via-orange-500 to-orange-600 hover:brightness-110 text-white'
                : 'bg-coral/90 hover:bg-coral text-white'
            }`}
          >
            {newItemType === 'priority' ? 'Add to Priority' : 'Add to To-Do'}
          </button>
        </form>
      </div>
    </div>
  )
}
