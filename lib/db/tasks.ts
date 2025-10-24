import { supabase } from '@/lib/supabase/client'
import { DbTaskInsert } from '@/components/types'
import { toast } from 'sonner'

/**
 * Add a task to a project
 */
export async function addTask(
  projectId: string,
  title: string,
  due?: string
): Promise<void> {
  const taskData: DbTaskInsert = {
    project_id: projectId,
    title,
    done: false,
    due: due || null,
  }

  const { error } = await supabase
    .from('tasks')
    .insert(taskData)

  if (error) {
    console.error('Error adding task:', error)
    toast.error('Failed to add task')
    throw error
  }

  toast.success('Task added')
}

/**
 * Toggle task completion status
 */
export async function toggleTask(id: string, done: boolean): Promise<void> {
  const updates: any = { done }
  
  if (done) {
    updates.completed_at = new Date().toISOString()
  } else {
    updates.completed_at = null
  }

  const { error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error toggling task:', error)
    toast.error('Failed to update task')
    throw error
  }
}

/**
 * Update a task
 */
export async function updateTask(
  id: string,
  updates: { title?: string; due?: string | null }
): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error updating task:', error)
    toast.error('Failed to update task')
    throw error
  }

  toast.success('Task updated')
}

/**
 * Delete a task
 */
export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting task:', error)
    toast.error('Failed to delete task')
    throw error
  }

  toast.success('Task deleted')
}
