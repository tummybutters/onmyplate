"use client"
import type { RefObject } from 'react'
import { memo, useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, useLayoutEffect, startTransition } from 'react'
import { AnimatePresence, MotionValue, motion, useAnimationFrame, useMotionValue } from 'framer-motion'
import { LayoutGrid, Plus, Search } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'
import ProjectDashboard from '@/components/ProjectDashboard'
import AddProjectModal from '@/components/AddProjectModal'
import MobileProjectMenu from '@/components/MobileProjectMenu'
import { ProjectStatus, Project } from '@/components/types'
import { useProjects, useCreateProject } from '@/lib/hooks/useProjects'
import { supabase } from '@/lib/supabase/client'
import BubbleBackgroundToggle, { BackgroundStyle } from '@/components/BubbleBackgroundToggle'
// Lazy-load analytics below the fold
const ProjectActivityCardsLazy = dynamic(() => import('@/components/ProjectActivityCards'), { ssr: false })

type Bubble = {
  id: string
  name: string
  stage: string
  priority: string | null
  tags: string[]
  updatedAt: string
}

const clampValue = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
const MIN_SPEED = 8
const MAX_SPEED = 60
const RESTITUTION = 1.1
const MIN_NORMAL_SPEED = MIN_SPEED * 1.3
const SEPARATION_PADDING = 1.2
const clampVectorSpeed = (vx: number, vy: number, minSpeed = MIN_SPEED, maxSpeed = MAX_SPEED) => {
  const speed = Math.hypot(vx, vy)
  if (speed === 0) return { vx: 0, vy: 0 }
  const clamped = clampValue(speed, minSpeed, maxSpeed)
  if (clamped === speed) return { vx, vy }
  const scale = clamped / speed
  return { vx: vx * scale, vy: vy * scale }
}
const randomVelocity = () => {
  const angle = Math.random() * Math.PI * 2
  const speed = MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED)
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed }
}

// Helper function to convert Project to Bubble
function projectToBubble(project: Project): Bubble {
  const priorityItem = project.priorities
    ?.filter(item => item.type === 'priority')
    .sort((a, b) => a.order - b.order)[0]
  const priority = priorityItem?.text ?? null
  
  // Extract tags from stack layers
  const tags = project.stack?.slice(0, 3).map(layer => layer.name) || []
  
  return {
    id: project.id,
    name: project.name,
    stage: project.status, // 'Idea', 'Building', 'Launched', 'Paused'
    priority: priority || null,
    tags,
    updatedAt: project.updatedAt ?? new Date().toISOString(),
  }
}

type BubbleState = {
  id: string
  size: number
  radius: number
  position: { x: number; y: number }
  velocity: { x: number; y: number }
  dragging: boolean
  motion: { x: MotionValue<number>; y: MotionValue<number> }
}

export default function HomeBubbles() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [bounds, setBounds] = useState({ width: 0, height: 0 })
  const [initialPositions, setInitialPositions] = useState<Record<string, { x: number; y: number }>>({})
  const analyticsRef = useRef<HTMLDivElement | null>(null)
  const [showAnalytics, setShowAnalytics] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isSmallScreen, setIsSmallScreen] = useState(false)
  const pageVisibleRef = useRef(true)
  const [bubbleBgStyle, setBubbleBgStyle] = useState<BackgroundStyle>('starry')

  // Fetch projects from database and convert to bubbles
  const { data: list = [], isLoading } = useProjects()
  const createProjectMutation = useCreateProject()
  const [selectedId, setSelectedId] = useState('')
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [focusedBubbleId, setFocusedBubbleId] = useState('')
  const selectProject = useCallback((id: string) => {
    startTransition(() => setSelectedId(id))
  }, [setSelectedId])
  const handleBubbleTap = useCallback((id: string) => {
    setFocusedBubbleId(prev => {
      if (prev === id) {
        selectProject(id)
        return ''
      }
      return id
    })
  }, [selectProject])

  // Convert projects to bubbles
  const bubbles = useMemo(() => list.map(projectToBubble), [list])

  const selectedProject = useMemo(() => list.find(p => p.id === selectedId), [list, selectedId])
  useEffect(() => {
    if (selectedId) {
      setFocusedBubbleId('')
    }
  }, [selectedId])

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    if (!q) return bubbles
    return bubbles.filter(p => [p.name, p.stage, p.priority ?? '', ...(p.tags||[])].join(' ').toLowerCase().includes(q))
  }, [bubbles, deferredQuery])
  useEffect(() => {
    if (focusedBubbleId && !filtered.some(b => b.id === focusedBubbleId)) {
      setFocusedBubbleId('')
    }
  }, [filtered, focusedBubbleId])

  const base = 102
  const vary = 102

  // Measure container bounds with ResizeObserver (pre-paint)
  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      const width = el.clientWidth
      const height = el.clientHeight
      if (width > 0 && height > 0) {
        setBounds({ width, height })
      }
    }
    update()
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => update())
      observer.observe(el)
    } else {
      window.addEventListener('resize', update)
    }
    return () => {
      if (observer) observer.disconnect()
      else window.removeEventListener('resize', update)
    }
  }, [])

  // Remeasure bounds when background style changes (in case it affects layout)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    setTimeout(() => {
      const width = el.clientWidth
      const height = el.clientHeight
      if (width > 0 && height > 0) {
        setBounds({ width, height })
      }
    }, 50)
  }, [bubbleBgStyle])

  // Lazy render analytics when in view
  useEffect(() => {
    const el = analyticsRef.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setShowAnalytics(true)
        io.disconnect()
      }
    }, { root: null, rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !('matchMedia' in window)) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(media.matches)
    onChange()
    if (media.addEventListener) media.addEventListener('change', onChange)
    else media.addListener(onChange)
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', onChange)
      else media.removeListener(onChange)
    }
  }, [])

  // Detect small screens for lighter star field
  useEffect(() => {
    if (typeof window === 'undefined' || !('matchMedia' in window)) return
    const mq = window.matchMedia('(max-width: 640px)')
    const onChange = () => setIsSmallScreen(mq.matches)
    onChange()
    if (mq.addEventListener) mq.addEventListener('change', onChange)
    else mq.addListener(onChange)
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange)
      else mq.removeListener(onChange)
    }
  }, [])

  // Pause physics when the tab is hidden
  useEffect(() => {
    const onVis = () => { pageVisibleRef.current = !document.hidden }
    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // Generate random non-overflowing starting positions within container
  useEffect(() => {
    if (!bounds.width || !bounds.height) return
    const pad = 16
    const topReserve = 65 // leave space for top controls inside the bubble card
    const next: Record<string, { x: number; y: number }> = {}
    bubbles.forEach((b, idx) => {
      const size = base + ((idx * 37) % vary)
      const maxX = Math.max(pad, bounds.width - size - pad)
      const maxY = Math.max(topReserve, bounds.height - size - pad)
      const x = Math.random() * maxX
      const y = topReserve + Math.random() * (maxY - topReserve)
      next[b.id] = { x, y }
    })
    setInitialPositions(next)
  }, [bounds, bubbles.length, base, vary])

  const bubbleStates = useRef<Record<string, BubbleState>>({})

  const registerBubble = useCallback((id: string, size: number, motion: { x: MotionValue<number>; y: MotionValue<number> }) => {
    if (!bounds.width || !bounds.height) {
      const fallbackW = typeof window !== 'undefined' ? window.innerWidth : 800
      const fallbackH = typeof window !== 'undefined' ? window.innerHeight : 600
      const startX = Math.max(0, (fallbackW - size) / 2)
      const startY = Math.max(0, (fallbackH - size) / 3)
      motion.x.set(startX)
      motion.y.set(startY)
      const initialVelocity = randomVelocity()
      bubbleStates.current[id] = {
        id,
        size,
        radius: size / 2,
        motion,
        position: { x: startX, y: startY },
        velocity: { x: initialVelocity.vx, y: initialVelocity.vy },
        dragging: false,
      }
      return
    }

    const maxX = Math.max(0, bounds.width - size)
    const maxY = Math.max(0, bounds.height - size)
    const proposedX = initialPositions[id]?.x ?? bounds.width / 2 - size / 2
    const proposedY = initialPositions[id]?.y ?? bounds.height / 2 - size / 2
    const startX = clampValue(proposedX, 0, maxX)
    const startY = clampValue(proposedY, 0, maxY)
    const existing = bubbleStates.current[id]

    if (existing) {
      existing.size = size
      existing.radius = size / 2
      existing.motion = motion
      existing.position.x = clampValue(existing.position.x, 0, maxX)
      existing.position.y = clampValue(existing.position.y, 0, maxY)
      motion.x.set(existing.position.x)
      motion.y.set(existing.position.y)
      return
    }

    const { vx, vy } = randomVelocity()
    bubbleStates.current[id] = {
      id,
      size,
      radius: size / 2,
      motion,
      position: { x: startX, y: startY },
      velocity: { x: vx, y: vy },
      dragging: false,
    }
    motion.x.set(startX)
    motion.y.set(startY)
  }, [bounds.width, bounds.height, initialPositions])

  const unregisterBubble = useCallback((id: string) => {
    delete bubbleStates.current[id]
  }, [])

  const handleDragStart = useCallback((id: string) => {
    setFocusedBubbleId(id)
    const state = bubbleStates.current[id]
    if (!state) return
    state.dragging = true
    state.velocity.x = 0
    state.velocity.y = 0
  }, [setFocusedBubbleId])

  const handleDrag = useCallback((id: string) => {
    const state = bubbleStates.current[id]
    if (!state) return
    if (!bounds.width || !bounds.height) return
    const maxX = Math.max(0, bounds.width - state.size)
    const maxY = Math.max(0, bounds.height - state.size)
    const nextX = clampValue(state.motion.x.get(), 0, maxX)
    const nextY = clampValue(state.motion.y.get(), 0, maxY)
    state.position.x = nextX
    state.position.y = nextY
  }, [bounds.width, bounds.height])

  const handleDragEnd = useCallback((id: string, velocity: { x: number; y: number }) => {
    const state = bubbleStates.current[id]
    if (!state) return
    if (!bounds.width || !bounds.height) return
    const maxX = Math.max(0, bounds.width - state.size)
    const maxY = Math.max(0, bounds.height - state.size)
    const nextX = clampValue(state.motion.x.get(), 0, maxX)
    const nextY = clampValue(state.motion.y.get(), 0, maxY)
    state.position.x = nextX
    state.position.y = nextY
    state.motion.x.set(nextX)
    state.motion.y.set(nextY)
    const speed = Math.hypot(velocity.x, velocity.y)
    if (speed < MIN_SPEED) {
      const random = randomVelocity()
      state.velocity.x = random.vx
      state.velocity.y = random.vy
    } else {
      const limited = clampVectorSpeed(velocity.x, velocity.y)
      state.velocity.x = limited.vx
      state.velocity.y = limited.vy
    }
    state.dragging = false
  }, [bounds.width, bounds.height])

  useEffect(() => {
    if (!bounds.width || !bounds.height) return
    Object.entries(bubbleStates.current).forEach(([id, state]) => {
      const maxX = Math.max(0, bounds.width - state.size)
      const maxY = Math.max(0, bounds.height - state.size)
      
      // Use initialPositions if available, otherwise keep current position
      if (initialPositions[id]) {
        state.position.x = clampValue(initialPositions[id].x, 0, maxX)
        state.position.y = clampValue(initialPositions[id].y, 0, maxY)
      } else {
        state.position.x = clampValue(state.position.x, 0, maxX)
        state.position.y = clampValue(state.position.y, 0, maxY)
      }
      
      state.motion.x.set(state.position.x)
      state.motion.y.set(state.position.y)
      
      // Always ensure bubble has velocity
      if (state.velocity.x === 0 && state.velocity.y === 0) {
        const vel = randomVelocity()
        state.velocity.x = vel.vx
        state.velocity.y = vel.vy
      }
    })
  }, [bounds.width, bounds.height, initialPositions])

  useAnimationFrame((_, delta) => {
    if (!bounds.width || !bounds.height) return
    if (!pageVisibleRef.current) return
    const dtScale = reducedMotion ? 0.25 : 1
    const dt = (Math.min(delta, 32) / 1000) * dtScale
    if (!dt) return
    const states = Object.values(bubbleStates.current)
    if (!states.length) return

    states.forEach(state => {
      const maxX = Math.max(0, bounds.width - state.size)
      const maxY = Math.max(0, bounds.height - state.size)

      if (state.dragging) {
        state.position.x = clampValue(state.motion.x.get(), 0, maxX)
        state.position.y = clampValue(state.motion.y.get(), 0, maxY)
        return
      }

      let nextX = state.position.x + state.velocity.x * dt
      let nextY = state.position.y + state.velocity.y * dt
      let bounced = false

      if (nextX <= 0) {
        nextX = 0
        if (state.velocity.x < 0) {
          state.velocity.x = -state.velocity.x
          bounced = true
        }
      } else if (nextX >= maxX) {
        nextX = maxX
        if (state.velocity.x > 0) {
          state.velocity.x = -state.velocity.x
          bounced = true
        }
      }

      if (nextY <= 0) {
        nextY = 0
        if (state.velocity.y < 0) {
          state.velocity.y = -state.velocity.y
          bounced = true
        }
      } else if (nextY >= maxY) {
        nextY = maxY
        if (state.velocity.y > 0) {
          state.velocity.y = -state.velocity.y
          bounced = true
        }
      }

      if (bounced) {
        state.velocity.x += (Math.random() - 0.5) * 6
        state.velocity.y += (Math.random() - 0.5) * 6
        const limited = clampVectorSpeed(state.velocity.x, state.velocity.y)
        state.velocity.x = limited.vx
        state.velocity.y = limited.vy
      }

      state.position.x = nextX
      state.position.y = nextY
    })

    const iterations = 3
    for (let iter = 0; iter < iterations; iter++) {
      let overlapFound = false
      for (let i = 0; i < states.length; i++) {
        for (let j = i + 1; j < states.length; j++) {
          const a = states[i]
          const b = states[j]
          const aCenterX = a.position.x + a.radius
          const aCenterY = a.position.y + a.radius
          const bCenterX = b.position.x + b.radius
          const bCenterY = b.position.y + b.radius
          let dx = bCenterX - aCenterX
          let dy = bCenterY - aCenterY
          let distSq = dx * dx + dy * dy
          const minDist = a.radius + b.radius
          if (distSq === 0) {
            dx = (Math.random() - 0.5) * 0.01
            dy = (Math.random() - 0.5) * 0.01
            distSq = dx * dx + dy * dy
          }
          if (distSq >= minDist * minDist) continue
          const dist = Math.sqrt(distSq)
          const overlap = minDist - dist
          const nx = dx / dist
          const ny = dy / dist
          const aMovable = !a.dragging
          const bMovable = !b.dragging
          if (!aMovable && !bMovable) continue
          overlapFound = true

          const separationOffset = SEPARATION_PADDING

          if (aMovable) {
            const shift = overlap * (bMovable ? 0.5 : 1) + separationOffset
            a.position.x -= nx * shift
            a.position.y -= ny * shift
          }
          if (bMovable) {
            const shift = overlap * (aMovable ? 0.5 : 1) + separationOffset
            b.position.x += nx * shift
            b.position.y += ny * shift
          }

          const impact = (a.velocity.x - b.velocity.x) * nx + (a.velocity.y - b.velocity.y) * ny

          if (impact > 0) {
            if (aMovable && bMovable) {
              const aNormal = a.velocity.x * nx + a.velocity.y * ny
              const bNormal = b.velocity.x * nx + b.velocity.y * ny
              const aTanX = a.velocity.x - aNormal * nx
              const aTanY = a.velocity.y - aNormal * ny
              const bTanX = b.velocity.x - bNormal * nx
              const bTanY = b.velocity.y - bNormal * ny

              let newANormal = bNormal * RESTITUTION
              let newBNormal = aNormal * RESTITUTION

              if (Math.abs(newANormal) < MIN_NORMAL_SPEED) {
                const desiredSign = Math.sign(newANormal || bNormal || -aNormal || -impact)
                const sign = desiredSign === 0 ? (Math.random() > 0.5 ? 1 : -1) : desiredSign
                newANormal = MIN_NORMAL_SPEED * sign
              }
              if (Math.abs(newBNormal) < MIN_NORMAL_SPEED) {
                const desiredSign = Math.sign(newBNormal || aNormal || -bNormal || impact)
                const sign = desiredSign === 0 ? (Math.random() > 0.5 ? 1 : -1) : desiredSign
                newBNormal = MIN_NORMAL_SPEED * sign
              }

              a.velocity.x = aTanX + newANormal * nx
              a.velocity.y = aTanY + newANormal * ny
              b.velocity.x = bTanX + newBNormal * nx
              b.velocity.y = bTanY + newBNormal * ny
            } else if (aMovable || bMovable) {
              const mover = aMovable ? a : b
              const moverNormal = mover.velocity.x * nx + mover.velocity.y * ny
              const moverTanX = mover.velocity.x - moverNormal * nx
              const moverTanY = mover.velocity.y - moverNormal * ny
              let reflectedNormal = -moverNormal * RESTITUTION
              if (Math.abs(reflectedNormal) < MIN_NORMAL_SPEED) {
                const desiredSign = Math.sign(reflectedNormal || -moverNormal || -impact)
                const sign = desiredSign === 0 ? (Math.random() > 0.5 ? 1 : -1) : desiredSign
                reflectedNormal = MIN_NORMAL_SPEED * sign
              }
              mover.velocity.x = moverTanX + reflectedNormal * nx
              mover.velocity.y = moverTanY + reflectedNormal * ny
            }
          }

          if (aMovable) {
            const limited = clampVectorSpeed(a.velocity.x, a.velocity.y)
            a.velocity.x = limited.vx
            a.velocity.y = limited.vy
          }
          if (bMovable) {
            const limited = clampVectorSpeed(b.velocity.x, b.velocity.y)
            b.velocity.x = limited.vx
            b.velocity.y = limited.vy
          }
        }
      }
      if (!overlapFound) break
    }

    states.forEach(state => {
      const maxX = Math.max(0, bounds.width - state.size)
      const maxY = Math.max(0, bounds.height - state.size)
      state.position.x = clampValue(state.position.x, 0, maxX)
      state.position.y = clampValue(state.position.y, 0, maxY)
      state.motion.x.set(state.position.x)
      state.motion.y.set(state.position.y)
    })
  })

  async function create(name: string, status: ProjectStatus): Promise<void> {
    if (!name) {
      throw new Error('Project name is required')
    }
    const newProject = await createProjectMutation.mutateAsync({ name, status })
    setSelectedId(newProject.id)
    setOpen(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f1624]">
        <div className="text-white text-lg">Loading your projects...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      <Link href="/home" prefetch className="sr-only" aria-hidden="true" tabIndex={-1} />
      {/* Mobile top bar with menu */}
      <div className="fixed top-0 left-0 right-0 md:hidden p-3 flex items-center justify-between z-30">
        <button onClick={() => setMenuOpen(true)} className="atlas-card px-3 py-2">Menu</button>
        <div className="atlas-card px-3 py-2">Atlas</div>
        <button onClick={() => setOpen(true)} className="px-3 py-2 rounded-lg bg-coral text-white text-sm">Add</button>
      </div>

      <Sidebar
        projects={list}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onOpenAdd={() => setOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex-1 p-3 md:p-6">
        {selectedProject ? (
          <ProjectDashboard project={selectedProject} />
        ) : (
        <div className="atlas-card p-3 overflow-hidden">
          <div className={`relative h-[58vh] w-full overflow-hidden rounded-3xl shadow-2xl transition-colors duration-500 ${bubbleBgStyle === 'starry' ? 'bubble-bg-starry' : 'bubble-bg-sunset'}`}>
            <div className="pointer-events-none absolute inset-0 z-20 rounded-3xl ring-1 ring-inset ring-white/10" aria-hidden="true" />
            
            {/* Starry background elements */}
            {bubbleBgStyle === 'starry' && (
              <>
                <AuroraBackground />
                <GridOverlay />
                <StarField count={reducedMotion ? 34 : (isSmallScreen ? 51 : 102)} />
              </>
            )}
            
            {/* Sunset background elements */}
            {bubbleBgStyle === 'sunset' && (
              <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" style={{ pointerEvents: 'none' }}>
                {/* Single sun in top right - moved down slightly */}
                <div className="absolute right-14 top-14 w-[190px] h-[190px] pointer-events-none">
                  <div className="sunset-circle sunset-circle-1 center color-border pointer-events-none">
                    <div className="sunset-circle sunset-circle-2 center color-border pointer-events-none">
                      <div className="sunset-circle sunset-circle-3 center color-border pointer-events-none">
                        <div className="sunset-circle sunset-circle-4 center color-border pointer-events-none">
                          <div className="sunset-circle-5 pointer-events-none"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Layered mountains - back to front, ensuring full bottom coverage */}
                {/* Layer 1 - Furthest back (lightest) */}
                <div className="sunset-mountain-layer absolute bottom-0 left-[-22%] w-[55%] h-[42%] rotate-45 pointer-events-none" style={{ backgroundColor: '#5a5a5a' }}></div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[28%] w-[50%] h-[40%] rotate-45 pointer-events-none" style={{ backgroundColor: '#585858' }}></div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[72%] w-[55%] h-[38%] rotate-45 pointer-events-none" style={{ backgroundColor: '#5c5c5c' }}></div>
                
                {/* Layer 2 - Middle layer */}
                <div className="sunset-mountain-layer absolute bottom-0 left-[-12%] w-[50%] h-[48%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#4a4a4a' }}></div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[30%] w-[48%] h-[50%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#4c4c4c' }}></div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[70%] w-[52%] h-[46%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#4e4e4e' }}></div>
                
                {/* Layer 3 - Front layer (darkest) - complete coverage */}
                <div className="sunset-mountain-layer absolute bottom-0 left-[-18%] w-[52%] h-[55%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#3a3a3a' }}>
                  {/* Snowcap on far-left front peak */}
                  <div className="sunset-snowcap" style={{ left: '74%', top: '-6px', width: '46px', height: '28px' }} />
                </div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[12%] w-[55%] h-[52%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#3c3c3c' }}></div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[45%] w-[50%] h-[58%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#3e3e3e' }}>
                  {/* Snowcap on central front peak */}
                  <div className="sunset-snowcap" style={{ left: '72%', top: '-10px', width: '54px', height: '32px' }} />
                </div>
                <div className="sunset-mountain-layer absolute bottom-0 left-[75%] w-[52%] h-[56%] rotate-45 pointer-events-none shadow" style={{ backgroundColor: '#383838' }}></div>

                {/* Atmospheric overlays (static) */}
                <div className="sunset-noise" />
                <div className="sunset-fog" />
              </div>
            )}

            {/* Top bar */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4 sm:p-6">
              {/* Background toggle button */}
              <div className="pointer-events-auto">
                <BubbleBackgroundToggle onStyleChange={setBubbleBgStyle} />
              </div>
              
              {/* Right side controls */}
              <div className="pointer-events-auto flex items-center gap-2">
                <div className="group relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                  <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a project…"
                    className="h-10 w-[220px] rounded-full border border-white/10 bg-white/5 pl-9 pr-4 text-sm text-white placeholder:text-white/40 outline-none backdrop-blur transition focus:border-fuchsia-400/40 focus:bg-white/10" />
                </div>
                <button onClick={() => {
                  // One-time line up of bubbles
                  const pad = 20
                  const cols = Math.max(1, Math.ceil(Math.sqrt(filtered.length)))
                  const cellW = Math.max(80, (bounds.width - pad * 2) / cols)
                  const cellH = Math.max(80, base + 40)
                  const topReserve = 65
                  filtered.forEach((b, idx) => {
                    const state = bubbleStates.current[b.id]
                    if (!state) return
                    const col = idx % cols
                    const row = Math.floor(idx / cols)
                    const tx = pad + col * cellW
                    const ty = topReserve + pad + row * cellH
                    state.position.x = clampValue(tx, 0, Math.max(0, bounds.width - state.size))
                    state.position.y = clampValue(ty, 0, Math.max(0, bounds.height - state.size))
                    state.motion.x.set(state.position.x)
                    state.motion.y.set(state.position.y)
                  })
                }} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-xs font-medium text-white/80 backdrop-blur transition hover:bg-white/10">
                  <LayoutGrid className="h-4 w-4" /> Line Up
                </button>
                <button onClick={() => setOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-coral/90 px-4 text-xs font-medium text-white hover:bg-coral">
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
            </div>

            {/* Bubble field */}
            <div ref={containerRef} className="absolute inset-0" style={{ zIndex: 10 }}>
              {filtered.length === 0 && bubbles.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-white/90 mb-2">No projects yet</h3>
                    <p className="text-sm text-white/60 mb-4">Create your first project to get started</p>
                    <button 
                      onClick={() => setOpen(true)}
                      className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-medium text-white hover:bg-coral/90 transition"
                    >
                      <Plus className="h-4 w-4" /> Create Project
                    </button>
                  </div>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-white/90 mb-2">No matches found</h3>
                    <p className="text-sm text-white/60">Try adjusting your search</p>
                  </div>
                </div>
              ) : (
                filtered.map((p, idx) => (
                  <FloatingBubble
                    key={p.id}
                    id={p.id}
                    index={idx}
                    name={p.name}
                    stage={p.stage}
                    priority={p.priority}
                    base={base}
                    vary={vary}
                    registerBubble={registerBubble}
                  unregisterBubble={unregisterBubble}
                  onDragStart={handleDragStart}
                  onDrag={handleDrag}
                  onDragEnd={handleDragEnd}
                  onActivate={handleBubbleTap}
                  isFocused={focusedBubbleId === p.id}
                  containerRef={containerRef}
                />
              ))
            )}
            </div>

            {/* Footer */}
            <div className="absolute bottom-3 right-3 text-xs text-white/60 z-30">Tip: Drag to hover; bubbles drift randomly</div>
          </div>
        </div>
        )}

        {/* Analytics cards under bubble screen */}
        <div ref={analyticsRef} className="mt-3">
          {showAnalytics ? <ProjectActivityCardsLazy projects={list} /> : null}
        </div>
      </div>

      <AddProjectModal open={open} onClose={() => setOpen(false)} onCreate={create} />
      <MobileProjectMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        projects={list}
        selectedId={selectedId}
        onSelect={selectProject}
        onAdd={() => setOpen(true)}
        onLogout={handleLogout}
      />
    </div>
  )
}

type FloatingBubbleProps = {
  id: string
  name: string
  stage: string
  priority: string | null
  index: number
  base: number
  vary: number
  registerBubble: (id: string, size: number, motion: { x: MotionValue<number>; y: MotionValue<number> }) => void
  unregisterBubble: (id: string) => void
  onDragStart: (id: string) => void
  onDrag: (id: string) => void
  onDragEnd: (id: string, velocity: { x: number; y: number }) => void
  onActivate: (id: string) => void
  isFocused: boolean
  containerRef: RefObject<HTMLDivElement>
}

const FloatingBubble = memo(function FloatingBubble({ id, name, stage, priority, index, base, vary, registerBubble, unregisterBubble, onDragStart, onDrag, onDragEnd, onActivate, isFocused, containerRef }: FloatingBubbleProps) {
  const size = useMemo(() => base + ((index * 37) % vary), [base, vary, index])
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [hovered, setHovered] = useState(false)
  const handleActivate = useCallback(() => {
    setHovered(false)
    onActivate(id)
  }, [id, onActivate, setHovered])

  useLayoutEffect(() => {
    registerBubble(id, size, { x, y })
    return () => unregisterBubble(id)
  }, [id, size, registerBubble, unregisterBubble])

  return (
    <motion.div
      style={{ x, y, willChange: 'transform' }}
      drag
      dragConstraints={containerRef}
      dragElastic={0.2}
      dragMomentum={false}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onDragStart={() => {
        setHovered(false)
        onDragStart(id)
      }}
      onDrag={() => onDrag(id)}
      onDragEnd={(_event, info) => {
        onDrag(id)
        onDragEnd(id, { x: info.velocity.x, y: info.velocity.y })
      }}
      onTap={handleActivate}
      role="button"
      tabIndex={0}
      aria-label={`Select project ${name}`}
      aria-pressed={isFocused}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleActivate()
        }
      }}
      className={`absolute cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-coral/80 ${isFocused ? 'z-20' : ''}`}
    >
      <div
        className={`relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-3 shadow-lg transition-[transform,box-shadow] duration-300 hover:scale-[1.02] ${isFocused ? 'ring-2 ring-coral/60 shadow-[0_0_35px_rgba(255,127,80,0.45)] scale-[1.02]' : ''}`}
        style={{ width: size, height: size }}
      >
        <div className="inline-flex items-center rounded-full border border-white/10 bg-white/10 px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-white/60">
          {stage}
        </div>
        <div className="mt-2 text-sm font-semibold text-white leading-snug">
          <span className="block max-h-[2.6em] overflow-hidden text-ellipsis">{name}</span>
        </div>
        <AnimatePresence>
          {hovered && (
            <motion.div
              key="bubble-tooltip"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute left-1/2 top-0 z-20 -mt-2 -translate-x-1/2 -translate-y-full"
            >
              <div className="max-w-[220px] rounded-xl border border-white/10 bg-black/75 px-3 py-2 text-xs text-white/80 shadow-xl backdrop-blur-md">
                <div className="text-[10px] uppercase tracking-wide text-white/50">Priority</div>
                <div className="mt-1 text-xs font-medium text-white/90">{priority || 'No priority set'}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
})

const AuroraBackground = memo(function AuroraBackground() {
  return <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(680px_340px_at_20%_-10%,#3b1d24_0%,transparent_60%),radial-gradient(680px_340px_at_120%_10%,#1b2e3a_0%,transparent_55%)]" />
})

const GridOverlay = memo(function GridOverlay() {
  return (
    <svg className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="g" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)" />
    </svg>
  )
})

function StarField({ count = 85 }: { count?: number }) {
  const starsRef = useRef<{ left: number; top: number; opacity: number }[]>([])
  if (starsRef.current.length !== count) {
    starsRef.current = Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      opacity: 0.5 + Math.random() * 0.5,
    }))
  }
  return (
    <div className="pointer-events-none absolute inset-0 z-[1]">
      {starsRef.current.map((s, i) => (
        <div key={i} className="absolute h-0.5 w-0.5 rounded-full bg-white/60" style={{ left: `${s.left}%`, top: `${s.top}%`, opacity: s.opacity }} />
      ))}
    </div>
  )
}
