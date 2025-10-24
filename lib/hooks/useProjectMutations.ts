'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addTimelineItem, updateTimelineItem, deleteTimelineItem } from '@/lib/db/timeline'
import { addTask, toggleTask, updateTask, deleteTask } from '@/lib/db/tasks'
import { addNote, updateNote, deleteNote } from '@/lib/db/notes'
import {
  addPriorityItem,
  updatePriorityItem,
  deletePriorityItem,
  completePriority,
} from '@/lib/db/priorities'
import {
  addLayer,
  updateLayer,
  deleteLayer,
  addToolToLayer,
  toggleToolConnection,
  removeToolFromLayer,
} from '@/lib/db/layers'

// Timeline mutations
export function useAddTimelineItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, text, date }: { projectId: string; text: string; date?: string }) =>
      addTimelineItem(projectId, text, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

// Task mutations
export function useAddTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, title, due }: { projectId: string; title: string; due?: string }) =>
      addTask(projectId, title, due),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useToggleTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) => toggleTask(id, done),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

// Note mutations
export function useAddNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, text }: { projectId: string; text: string }) =>
      addNote(projectId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

// Priority mutations
export function useAddPriorityItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, text, type }: { projectId: string; text: string; type: 'priority' | 'todo' }) =>
      addPriorityItem(projectId, text, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useUpdatePriorityItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }: {
      id: string
      updates: { text?: string; order_index?: number; type?: 'priority' | 'todo' }
    }) => updatePriorityItem(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useDeletePriorityItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deletePriorityItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useCompletePriority() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, priorityId, text, originalOrder }: {
      projectId: string
      priorityId: string
      text: string
      originalOrder: number
    }) => completePriority(projectId, priorityId, text, originalOrder),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

// Layer mutations
export function useAddLayer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, name, color, emoji }: {
      projectId: string
      name: string
      color: string
      emoji?: string
    }) => addLayer(projectId, name, color, emoji),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useAddToolToLayer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ layerId, toolId, connected }: {
      layerId: string
      toolId: string
      connected?: boolean
    }) => addToolToLayer(layerId, toolId, connected),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useToggleToolConnection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ layerId, toolId, connected }: {
      layerId: string
      toolId: string
      connected: boolean
    }) => toggleToolConnection(layerId, toolId, connected),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useRemoveToolFromLayer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ layerId, toolId }: { layerId: string; toolId: string }) =>
      removeToolFromLayer(layerId, toolId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}
