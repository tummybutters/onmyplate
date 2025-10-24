import { supabase } from '@/lib/supabase/client'
import { DbLayerInsert, DbLayerToolInsert } from '@/components/types'
import { toolLibrary, type ToolDefinition } from '@/lib/toolLibrary'
import { toast } from 'sonner'

/**
 * Fetch all available tools (from hardcoded library)
 */
export function fetchTools(): ToolDefinition[] {
  return toolLibrary
}

/**
 * Add a layer to a project
 */
export async function addLayer(
  projectId: string,
  name: string,
  color: string,
  emoji?: string
): Promise<void> {
  // Get the max order for this project
  const { data: existing, error: fetchError } = await supabase
    .from('layers')
    .select('order_index')
    .eq('project_id', projectId)
    .order('order_index', { ascending: false })
    .limit(1)

  if (fetchError) {
    console.error('Error fetching layers:', fetchError)
    throw fetchError
  }

  const maxOrder = existing && existing.length > 0 ? existing[0].order_index : -1

  const layerData: DbLayerInsert = {
    project_id: projectId,
    name,
    color,
    emoji: emoji || null,
    order_index: maxOrder + 1,
  }

  const { error } = await supabase
    .from('layers')
    .insert(layerData)

  if (error) {
    console.error('Error adding layer:', error)
    toast.error('Failed to add layer')
    throw error
  }

  toast.success('Layer added')
}

/**
 * Update a layer
 */
export async function updateLayer(
  id: string,
  updates: { name?: string; color?: string; emoji?: string | null; order_index?: number }
): Promise<void> {
  const { error } = await supabase
    .from('layers')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error updating layer:', error)
    toast.error('Failed to update layer')
    throw error
  }

  toast.success('Layer updated')
}

/**
 * Delete a layer (and all associated tools via CASCADE)
 */
export async function deleteLayer(id: string): Promise<void> {
  const { error } = await supabase
    .from('layers')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting layer:', error)
    toast.error('Failed to delete layer')
    throw error
  }

  toast.success('Layer deleted')
}

/**
 * Add a tool to a layer
 */
export async function addToolToLayer(
  layerId: string,
  toolId: string,
  connected: boolean = false
): Promise<void> {
  const layerToolData: DbLayerToolInsert = {
    layer_id: layerId,
    tool_id: toolId,
    connected,
  }

  const { error } = await supabase
    .from('layer_tools')
    .insert(layerToolData)

  if (error) {
    console.error('Error adding tool to layer:', error)
    toast.error('Failed to add tool')
    throw error
  }

  toast.success('Tool added')
}

/**
 * Toggle tool connection status
 */
export async function toggleToolConnection(
  layerId: string,
  toolId: string,
  connected: boolean
): Promise<void> {
  const { error } = await supabase
    .from('layer_tools')
    .update({ connected })
    .eq('layer_id', layerId)
    .eq('tool_id', toolId)

  if (error) {
    console.error('Error toggling tool connection:', error)
    toast.error('Failed to update tool connection')
    throw error
  }
}

/**
 * Remove a tool from a layer
 */
export async function removeToolFromLayer(
  layerId: string,
  toolId: string
): Promise<void> {
  const { error } = await supabase
    .from('layer_tools')
    .delete()
    .eq('layer_id', layerId)
    .eq('tool_id', toolId)

  if (error) {
    console.error('Error removing tool from layer:', error)
    toast.error('Failed to remove tool')
    throw error
  }

  toast.success('Tool removed')
}
