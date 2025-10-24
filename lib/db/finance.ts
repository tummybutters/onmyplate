import { supabase } from '@/lib/supabase/client'
import { DbBusinessWishlistItemInsert, DbRecurringCostInsert } from '@/components/types'
import { toast } from 'sonner'

type WishlistInput = {
  title: string
  url?: string
  price: number
}

type RecurringCostInput = {
  name: string
  amount: number
  startDate?: string
}

export async function addWishlistItem(projectId: string, input: WishlistInput): Promise<void> {
  const { title, url, price } = input
  const sanitizedPrice = Number(price) || 0
  const currency = 'USD'

  // Determine next priority position
  let priority = 0
  const { data: existingPriority, error: priorityError } = await supabase
    .from('business_wishlist_items')
    .select('priority')
    .eq('project_id', projectId)
    .order('priority', { ascending: false })
    .limit(1)

  if (!priorityError && existingPriority && existingPriority.length > 0) {
    priority = (existingPriority[0]?.priority ?? 0) + 1
  }

  const payload: DbBusinessWishlistItemInsert = {
    project_id: projectId,
    title,
    url: url?.trim() || null,
    price: sanitizedPrice,
    currency,
    priority,
    notes: null,
  }

  const { error: insertError } = await supabase
    .from('business_wishlist_items')
    .insert(payload)

  if (insertError) {
    console.error('Error adding wishlist item:', insertError)
    toast.error('Failed to add wishlist item')
    throw insertError
  }

  toast.success('Wishlist item added')
}

export async function deleteWishlistItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('business_wishlist_items')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting wishlist item:', error)
    toast.error('Failed to delete wishlist item')
    throw error
  }

  toast.success('Wishlist item removed')
}

export async function reorderWishlistItems(
  projectId: string,
  orderedIds: string[]
): Promise<void> {
  if (orderedIds.length === 0) return

  const updates = orderedIds.map((id, index) =>
    supabase
      .from('business_wishlist_items')
      .update({ priority: index })
      .eq('id', id)
      .eq('project_id', projectId)
  )

  const results = await Promise.allSettled(updates)
  const rejected = results.find((result) => result.status === 'rejected')

  if (rejected) {
    console.error('Error reordering wishlist items:', rejected.reason)
    toast.error('Failed to reorder wishlist')
    throw rejected.reason
  }

  toast.success('Wishlist order updated')
}

export async function addRecurringCost(projectId: string, input: RecurringCostInput): Promise<void> {
  const { name, amount, startDate } = input

  const sanitizedAmount = Number(amount)
  if (Number.isNaN(sanitizedAmount) || sanitizedAmount < 0) {
    throw new Error('Amount must be a non-negative number')
  }

  const billingDay = startDate ? Number(startDate.split('-')[2] ?? '') || null : null

  const payload: DbRecurringCostInsert = {
    project_id: projectId,
    name,
    vendor: null,
    amount: sanitizedAmount,
    currency: 'USD',
    billing_interval: 'monthly',
    billing_day: billingDay,
    start_date: startDate ?? null,
    end_date: null,
    auto_renew: true,
    notes: null,
  }

  const { error } = await supabase
    .from('recurring_costs')
    .insert(payload)

  if (error) {
    console.error('Error adding recurring cost:', error)
    toast.error('Failed to add recurring cost')
    throw error
  }

  toast.success('Recurring cost added')
}

export async function deleteRecurringCost(id: string): Promise<void> {
  const { error } = await supabase
    .from('recurring_costs')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting recurring cost:', error)
    toast.error('Failed to delete recurring cost')
    throw error
  }

  toast.success('Recurring cost removed')
}
