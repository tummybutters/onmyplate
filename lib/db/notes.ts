import { supabase } from '@/lib/supabase/client'
import { DbNoteInsert } from '@/components/types'
import { toast } from 'sonner'

/**
 * Add a note to a project
 */
export async function addNote(projectId: string, text: string): Promise<void> {
  const noteData: DbNoteInsert = {
    project_id: projectId,
    text,
  }

  const { error } = await supabase
    .from('notes')
    .insert(noteData)

  if (error) {
    console.error('Error adding note:', error)
    toast.error('Failed to add note')
    throw error
  }

  toast.success('Note added')
}

/**
 * Update a note
 */
export async function updateNote(id: string, text: string): Promise<void> {
  const { error } = await supabase
    .from('notes')
    .update({ text })
    .eq('id', id)

  if (error) {
    console.error('Error updating note:', error)
    toast.error('Failed to update note')
    throw error
  }

  toast.success('Note updated')
}

/**
 * Delete a note
 */
export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting note:', error)
    toast.error('Failed to delete note')
    throw error
  }

  toast.success('Note deleted')
}
