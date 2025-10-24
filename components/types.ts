import { Database } from '@/lib/supabase/database.types'

// Database types (from Supabase)
export type DbProject = Database['public']['Tables']['projects']['Row']
export type DbTimelineItem = Database['public']['Tables']['timeline_items']['Row']
export type DbTask = Database['public']['Tables']['tasks']['Row']
export type DbNote = Database['public']['Tables']['notes']['Row']
export type DbPriorityItem = Database['public']['Tables']['priority_items']['Row']
export type DbBusinessWishlistItem = Database['public']['Tables']['business_wishlist_items']['Row']
export type DbCompletedPriority = Database['public']['Tables']['completed_priorities']['Row']
export type DbLayer = Database['public']['Tables']['layers']['Row']
export type DbRecurringCost = Database['public']['Tables']['recurring_costs']['Row']
// Tools are now hardcoded - import from toolLibrary instead
// export type DbTool = Database['public']['Tables']['tools']['Row']
export type DbLayerTool = Database['public']['Tables']['layer_tools']['Row']

// Insert types (for creating new records)
export type DbProjectInsert = Database['public']['Tables']['projects']['Insert']
export type DbTimelineItemInsert = Database['public']['Tables']['timeline_items']['Insert']
export type DbTaskInsert = Database['public']['Tables']['tasks']['Insert']
export type DbNoteInsert = Database['public']['Tables']['notes']['Insert']
export type DbPriorityItemInsert = Database['public']['Tables']['priority_items']['Insert']
export type DbBusinessWishlistItemInsert = Database['public']['Tables']['business_wishlist_items']['Insert']
export type DbCompletedPriorityInsert = Database['public']['Tables']['completed_priorities']['Insert']
export type DbLayerInsert = Database['public']['Tables']['layers']['Insert']
export type DbRecurringCostInsert = Database['public']['Tables']['recurring_costs']['Insert']
export type DbLayerToolInsert = Database['public']['Tables']['layer_tools']['Insert']

// UI types (for components - keep existing structure for backward compatibility)
export type ProjectStatus = 'Idea' | 'Building' | 'Launched' | 'Paused'

export interface TimelineItem {
  id: string
  date: string
  text: string
}

export interface TaskItem {
  id: string
  title: string
  done: boolean
  due?: string
  completedAt?: string
}

export interface NoteItem {
  id: string
  text: string
  createdAt: string
}

export interface PriorityItem {
  id: string
  text: string
  order: number
  type: 'priority' | 'todo'
}

export interface CompletedPriorityItem {
  id: string
  text: string
  completedAt: string
  originalOrder: number
}

export interface Tool {
  id: string
  name: string
  category: string
  connected: boolean
  logo?: string
}

export interface Layer {
  id: string
  name: string
  color: string
  emoji?: string
  tools: Tool[]
}

export interface BusinessWishlistItem {
  id: string
  title: string
  url?: string
  price: number
  currency: string
  priority: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export type BillingInterval = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export interface RecurringCost {
  id: string
  name: string
  vendor?: string
  amount: number
  currency: string
  billingInterval: BillingInterval
  billingDay?: number
  startDate?: string
  endDate?: string
  autoRenew: boolean
  notes?: string
  amountMonthly: number
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  status: ProjectStatus
  timeline: TimelineItem[]
  tasks: TaskItem[]
  notes: NoteItem[]
  stack: Layer[]
  priorities: PriorityItem[]
  completedPriorities?: CompletedPriorityItem[]
  wishlist: BusinessWishlistItem[]
  recurringCosts: RecurringCost[]
  color?: string
  emoji?: string
  missionStatement?: string
  websiteUrl?: string
  updatedAt: string
}

// Type converters: Database -> UI
export function dbTimelineToUI(item: DbTimelineItem): TimelineItem {
  return {
    id: item.id,
    date: item.date,
    text: item.text,
  }
}

export function dbTaskToUI(task: DbTask): TaskItem {
  return {
    id: task.id,
    title: task.title,
    done: task.done,
    due: task.due || undefined,
    completedAt: task.completed_at || undefined,
  }
}

export function dbNoteToUI(note: DbNote): NoteItem {
  return {
    id: note.id,
    text: note.text,
    createdAt: note.created_at,
  }
}

export function dbPriorityToUI(item: DbPriorityItem): PriorityItem {
  return {
    id: item.id,
    text: item.text,
    order: item.order_index,
    type: item.type,
  }
}

export function dbCompletedPriorityToUI(item: DbCompletedPriority): CompletedPriorityItem {
  return {
    id: item.id,
    text: item.text,
    completedAt: item.completed_at,
    originalOrder: item.original_order,
  }
}

export function dbToolToUI(toolId: string, connected: boolean): Tool {
  // Import at runtime to avoid circular dependencies
  const { getToolById } = require('@/lib/toolLibrary')
  const tool = getToolById(toolId)
  
  if (!tool) {
    // If tool not found, return a placeholder
    return {
      id: toolId,
      name: toolId,
      category: 'unknown',
      connected,
    }
  }
  
  return {
    id: tool.id,
    name: tool.name,
    category: tool.category,
    connected,
    logo: tool.logo,
  }
}

export function dbLayerToUI(layer: DbLayer, layerTools: DbLayerTool[]): Layer {
  const layerToolsList = layerTools.filter(lt => lt.layer_id === layer.id)
  const layerToolsWithData = layerToolsList.map(lt => 
    dbToolToUI(lt.tool_id, lt.connected)
  )

  return {
    id: layer.id,
    name: layer.name,
    color: layer.color,
    emoji: layer.emoji || undefined,
    tools: layerToolsWithData,
  }
}

export function dbWishlistItemToUI(item: DbBusinessWishlistItem): BusinessWishlistItem {
  return {
    id: item.id,
    title: item.title,
    url: item.url || undefined,
    price: Number(item.price ?? 0),
    currency: item.currency,
    priority: item.priority,
    notes: item.notes || undefined,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }
}

export function dbRecurringCostToUI(item: DbRecurringCost): RecurringCost {
  return {
    id: item.id,
    name: item.name,
    vendor: item.vendor || undefined,
    amount: Number(item.amount ?? 0),
    currency: item.currency,
    billingInterval: item.billing_interval,
    billingDay: item.billing_day ?? undefined,
    startDate: item.start_date ?? undefined,
    endDate: item.end_date ?? undefined,
    autoRenew: item.auto_renew,
    notes: item.notes || undefined,
    amountMonthly: Number(item.amount_monthly ?? 0),
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }
}

// Full project with all related data
export interface ProjectWithRelations extends DbProject {
  timeline_items: DbTimelineItem[]
  tasks: DbTask[]
  notes: DbNote[]
  layers: (DbLayer & {
    layer_tools: DbLayerTool[]
  })[]
  priority_items: DbPriorityItem[]
  completed_priorities: DbCompletedPriority[]
  business_wishlist_items: DbBusinessWishlistItem[]
  recurring_costs: DbRecurringCost[]
}

export function dbProjectToUI(projectWithRelations: ProjectWithRelations): Project {
  return {
    id: projectWithRelations.id,
    name: projectWithRelations.name,
    status: projectWithRelations.status,
    color: projectWithRelations.color || undefined,
    emoji: projectWithRelations.emoji || undefined,
    missionStatement: projectWithRelations.mission_statement || undefined,
    websiteUrl: projectWithRelations.website_url || undefined,
    timeline: projectWithRelations.timeline_items.map(dbTimelineToUI),
    tasks: projectWithRelations.tasks.map(dbTaskToUI),
    notes: projectWithRelations.notes.map(dbNoteToUI),
    stack: projectWithRelations.layers.map(layer => 
      dbLayerToUI(layer, layer.layer_tools)
    ),
    priorities: projectWithRelations.priority_items.map(dbPriorityToUI),
    completedPriorities: projectWithRelations.completed_priorities.map(dbCompletedPriorityToUI),
    wishlist: projectWithRelations.business_wishlist_items.map(dbWishlistItemToUI),
    recurringCosts: projectWithRelations.recurring_costs.map(dbRecurringCostToUI),
    updatedAt: projectWithRelations.updated_at,
  }
}
