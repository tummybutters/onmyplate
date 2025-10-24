import { supabase } from '@/lib/supabase/client'
import { DbPriorityItemInsert, DbCompletedPriorityInsert } from '@/components/types'
import { toast } from 'sonner'

/**
 * Add a priority or todo item
 */
export async function addPriorityItem(
  projectId: string,
  text: string,
  type: 'priority' | 'todo'
): Promise<void> {
  // Get the max order for this type
  const { data: existing, error: fetchError } = await supabase
    .from('priority_items')
    .select('order_index')
    .eq('project_id', projectId)
    .eq('type', type)
    .order('order_index', { ascending: false })
    .limit(1)

  if (fetchError) {
    console.error('Error fetching priority items:', fetchError)
    throw fetchError
  }

  const maxOrder = existing && existing.length > 0 ? existing[0].order_index : -1

  const itemData: DbPriorityItemInsert = {
    project_id: projectId,
    text,
    type,
    order_index: maxOrder + 1,
  }

  const { error } = await supabase
    .from('priority_items')
    .insert(itemData)

  if (error) {
    console.error('Error adding priority item:', error)
    toast.error('Failed to add item')
    throw error
  }

  toast.success(`${type === 'priority' ? 'Priority' : 'Todo'} added`)
}

/**
 * Update a priority item
 */
export async function updatePriorityItem(
  id: string,
  updates: { text?: string; order_index?: number; type?: 'priority' | 'todo' }
): Promise<void> {
  const { error } = await supabase
    .from('priority_items')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error updating priority item:', error)
    toast.error('Failed to update item')
    throw error
  }
}

/**
 * Delete a priority item
 */
export async function deletePriorityItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('priority_items')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting priority item:', error)
    toast.error('Failed to delete item')
    throw error
  }

  toast.success('Item deleted')
}

/**
 * Complete a priority (moves it to completed_priorities)
 */
export async function completePriority(
  projectId: string,
  priorityId: string,
  text: string,
  originalOrder: number
): Promise<void> {
  // Start a transaction-like operation
  const { error: deleteError } = await supabase
    .from('priority_items')
    .delete()
    .eq('id', priorityId)

  if (deleteError) {
    console.error('Error deleting priority:', deleteError)
    toast.error('Failed to complete priority')
    throw deleteError
  }

  const completedData: DbCompletedPriorityInsert = {
    project_id: projectId,
    text,
    original_order: originalOrder,
    completed_at: new Date().toISOString(),
  }

  const { error: insertError } = await supabase
    .from('completed_priorities')
    .insert(completedData)

  if (insertError) {
    console.error('Error adding completed priority:', insertError)
    toast.error('Failed to complete priority')
    throw insertError
  }

  toast.success('Priority completed! 🎉')
}

/**
 * Delete a completed priority
 */
export async function deleteCompletedPriority(id: string): Promise<void> {
  const { error } = await supabase
    .from('completed_priorities')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting completed priority:', error)
    toast.error('Failed to delete completed priority')
    throw error
  }

  toast.success('Completed priority deleted')
}
