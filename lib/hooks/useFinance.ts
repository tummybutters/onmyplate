"use client"

import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  addWishlistItem,
  deleteWishlistItem,
  addRecurringCost,
  deleteRecurringCost,
  reorderWishlistItems,
} from '@/lib/db/finance'
export function useAddWishlistItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, title, url, price }: {
      projectId: string
      title: string
      url?: string
      price: number
    }) => addWishlistItem(projectId, { title, url, price }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useDeleteWishlistItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteWishlistItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useReorderWishlist() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, orderedIds }: { projectId: string; orderedIds: string[] }) =>
      reorderWishlistItems(projectId, orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useAddRecurringCost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, name, amount, startDate }: {
      projectId: string
      name: string
      amount: number
      startDate?: string
    }) => addRecurringCost(projectId, {
      name,
      amount,
      startDate,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useDeleteRecurringCost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteRecurringCost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}
