import { supabase } from '@/lib/supabase/client'
import {
  Project,
  ProjectStatus,
  ProjectWithRelations,
  dbProjectToUI,
  DbProjectInsert,
} from '@/components/types'
import { DEFAULT_STACK_LAYERS } from '@/lib/defaultStackLayers'
import { toast } from 'sonner'

/**
 * Fetch all projects for the current user with all related data
 */
export async function fetchProjects(): Promise<Project[]> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      timeline_items (*),
      tasks (*),
      notes (*),
      priority_items (*),
      completed_priorities (*),
      business_wishlist_items (*),
      recurring_costs (*),
      layers (
        *,
        layer_tools (
          *
        )
      )
    `)
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects:', error)
    toast.error('Failed to load projects')
    throw error
  }

  // Sort nested arrays
  const projectsWithRelations = (data || []).map(project => ({
    ...project,
    timeline_items: (project.timeline_items || []).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ),
    tasks: (project.tasks || []).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
    notes: (project.notes || []).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
    priority_items: (project.priority_items || []).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'priority' ? -1 : 1
      return a.order_index - b.order_index
    }),
    completed_priorities: (project.completed_priorities || []).sort((a, b) => 
      new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
    ),
    business_wishlist_items: (project.business_wishlist_items || []).sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    }),
    recurring_costs: (project.recurring_costs || []).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
    layers: (project.layers || []).sort((a, b) => a.order_index - b.order_index),
  })) as ProjectWithRelations[]

  return projectsWithRelations.map(dbProjectToUI)
}

/**
 * Fetch a single project by ID with all related data
 */
export async function fetchProject(id: string): Promise<Project> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      timeline_items (*),
      tasks (*),
      notes (*),
      priority_items (*),
      completed_priorities (*),
      business_wishlist_items (*),
      recurring_costs (*),
      layers (
        *,
        layer_tools (
          *
        )
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error) {
    console.error('Error fetching project:', error)
    toast.error('Failed to load project')
    throw error
  }

  if (!data) {
    throw new Error('Project not found')
  }

  // Sort nested arrays
  const projectWithRelations = {
    ...data,
    timeline_items: (data.timeline_items || []).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ),
    tasks: (data.tasks || []).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
    notes: (data.notes || []).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
    priority_items: (data.priority_items || []).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'priority' ? -1 : 1
      return a.order_index - b.order_index
    }),
    completed_priorities: (data.completed_priorities || []).sort((a, b) => 
      new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
    ),
    business_wishlist_items: (data.business_wishlist_items || []).sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    }),
    recurring_costs: (data.recurring_costs || []).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
    layers: (data.layers || []).sort((a, b) => a.order_index - b.order_index),
  } as ProjectWithRelations

  return dbProjectToUI(projectWithRelations)
}

/**
 * Create a new project
 */
export async function createProject(
  name: string,
  status: ProjectStatus,
  options?: { color?: string; emoji?: string; missionStatement?: string; websiteUrl?: string }
): Promise<Project> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Not authenticated')
  }

  const projectData: DbProjectInsert = {
    user_id: user.id,
    name,
    status,
    color: options?.color || null,
    emoji: options?.emoji || null,
    mission_statement: options?.missionStatement || null,
    website_url: options?.websiteUrl || null,
  }

  const { data, error } = await supabase
    .from('projects')
    .insert(projectData)
    .select(`
      *,
      timeline_items (*),
      tasks (*),
      notes (*),
      priority_items (*),
      completed_priorities (*),
      business_wishlist_items (*),
      recurring_costs (*),
      layers (
        *,
        layer_tools (
          *
        )
      )
    `)
    .single()

  if (error) {
    console.error('Error creating project:', error)
    toast.error('Failed to create project')
    throw error
  }

  if (!data) {
    throw new Error('Failed to create project')
  }

  const defaultLayers = DEFAULT_STACK_LAYERS.map((layer, index) => ({
    project_id: data.id,
    name: layer.name,
    color: layer.color,
    emoji: layer.emoji || null,
    order_index: index,
  }))

  const { error: layerError } = await supabase
    .from('layers')
    .insert(defaultLayers)

  if (layerError) {
    console.error('Error creating default layers:', layerError)
    const { error: cleanupError } = await supabase
      .from('projects')
      .delete()
      .eq('id', data.id)
    if (cleanupError) {
      console.error('Failed to clean up project after layer error:', cleanupError)
    }
    toast.error('Failed to set up project stack')
    throw layerError
  }

  const project = await fetchProject(data.id)
  toast.success('Project created successfully')
  return project
}

/**
 * Update a project
 */
export async function updateProject(
  id: string,
  updates: {
    name?: string
    status?: ProjectStatus
    color?: string | null
    emoji?: string | null
    missionStatement?: string | null
    websiteUrl?: string | null
  }
): Promise<void> {
  const updateData: any = {}
  
  if (updates.name !== undefined) updateData.name = updates.name
  if (updates.status !== undefined) updateData.status = updates.status
  if (updates.color !== undefined) updateData.color = updates.color
  if (updates.emoji !== undefined) updateData.emoji = updates.emoji
  if (updates.missionStatement !== undefined) updateData.mission_statement = updates.missionStatement
  if (updates.websiteUrl !== undefined) updateData.website_url = updates.websiteUrl

  const { error } = await supabase
    .from('projects')
    .update(updateData)
    .eq('id', id)

  if (error) {
    console.error('Error updating project:', error)
    toast.error('Failed to update project')
    throw error
  }

  toast.success('Project updated')
}

/**
 * Delete a project (and all related data via CASCADE)
 */
export async function deleteProject(id: string): Promise<void> {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting project:', error)
    toast.error('Failed to delete project')
    throw error
  }

  toast.success('Project deleted')
}
