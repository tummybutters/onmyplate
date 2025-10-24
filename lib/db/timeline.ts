import { supabase } from '@/lib/supabase/client'
import { DbTimelineItemInsert } from '@/components/types'
import { toast } from 'sonner'

/**
 * Add a timeline item to a project
 */
export async function addTimelineItem(
  projectId: string,
  text: string,
  date?: string
): Promise<void> {
  const itemData: DbTimelineItemInsert = {
    project_id: projectId,
    text,
    date: date || new Date().toISOString().slice(0, 10),
  }

  const { error } = await supabase
    .from('timeline_items')
    .insert(itemData)

  if (error) {
    console.error('Error adding timeline item:', error)
    toast.error('Failed to add timeline item')
    throw error
  }

  toast.success('Timeline updated')
}

/**
 * Update a timeline item
 */
export async function updateTimelineItem(
  id: string,
  updates: { text?: string; date?: string }
): Promise<void> {
  const { error } = await supabase
    .from('timeline_items')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error updating timeline item:', error)
    toast.error('Failed to update timeline item')
    throw error
  }

  toast.success('Timeline item updated')
}

/**
 * Delete a timeline item
 */
export async function deleteTimelineItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('timeline_items')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting timeline item:', error)
    toast.error('Failed to delete timeline item')
    throw error
  }

  toast.success('Timeline item deleted')
}
