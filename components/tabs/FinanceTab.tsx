"use client"

import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { Briefcase, Coins, MinusCircle, PiggyBank, Trash2 } from 'lucide-react'
import type { BusinessWishlistItem, Project, RecurringCost } from '@/components/types'

const formatCurrency = (currency: string, amount: number) => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

function FloatingInput(props: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  required?: boolean
  min?: number
  max?: number
  step?: string
  autoComplete?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
}) {
  const {
    label,
    value,
    onChange,
    type = 'text',
    required,
    min,
    max,
      step,
      autoComplete,
      inputMode,
    } = props
  const id = useId()
  const isFilled = value !== ''
  return (
    <div className="relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        min={min}
        max={max}
        step={step}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder=" "
        className="peer block w-full rounded-full border border-white/10 bg-white/[0.04] px-4 pb-2 pt-5 text-sm text-white/90 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] transition-colors duration-200 placeholder:text-white/40 focus:border-coral/60 focus:outline-none focus:ring-2 focus:ring-coral/30 focus:shadow-[0_0_20px_rgba(251,115,106,0.25)]"
      />
      <label
        htmlFor={id}
        className={`pointer-events-none absolute left-4 text-xs font-medium tracking-wide text-white/60 transition-all ${
          isFilled ? 'top-1.5 text-[0.7rem] text-white' : 'top-1/2 -translate-y-1/2 text-sm'
        } peer-focus:top-1.5 peer-focus:text-[0.7rem] peer-focus:text-white`}
      >
        {label}
      </label>
    </div>
  )
}

type AddWishlistPayload = {
  title: string
  url?: string
  price: number
}

type AddRecurringPayload = {
  name: string
  amount: number
  startDate?: string
}

interface FinanceTabProps {
  project: Project
  wishlist: BusinessWishlistItem[]
  recurringCosts: RecurringCost[]
  onAddWishlistItem: (payload: AddWishlistPayload) => Promise<void>
  onDeleteWishlistItem: (id: string) => void
  onAddRecurringCost: (payload: AddRecurringPayload) => Promise<void>
  onDeleteRecurringCost: (id: string) => void
  onReorderWishlist: (orderedIds: string[]) => void
  isSavingWishlist: boolean
  isSavingRecurring: boolean
  isReorderingWishlist: boolean
}

export default function FinanceTab({
  project,
  wishlist,
  recurringCosts,
  onAddWishlistItem,
  onDeleteWishlistItem,
  onAddRecurringCost,
  onDeleteRecurringCost,
  onReorderWishlist,
  isSavingWishlist,
  isSavingRecurring,
  isReorderingWishlist,
}: FinanceTabProps) {
  const [wishlistForm, setWishlistForm] = useState({
    title: '',
    price: '',
    url: '',
  })

  const [recurringForm, setRecurringForm] = useState({
    name: '',
    amount: '',
    chargeDate: '',
  })

  const burnCurrency = recurringCosts[0]?.currency ?? 'USD'
  const wishlistCurrency = wishlist[0]?.currency ?? 'USD'

  const totalMonthlyBurn = useMemo(
    () => recurringCosts.reduce((sum, cost) => sum + (cost.amountMonthly || 0), 0),
    [recurringCosts]
  )

  const wishlistTotal = useMemo(
    () => wishlist.reduce((sum, item) => sum + (item.price || 0), 0),
    [wishlist]
  )

  const handleWishlistSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!wishlistForm.title.trim()) return
    const priceValue = parseFloat(wishlistForm.price || '0')
    try {
      await onAddWishlistItem({
        title: wishlistForm.title.trim(),
        url: wishlistForm.url.trim() || undefined,
        price: Number.isNaN(priceValue) ? 0 : priceValue,
      })
      setWishlistForm({
        title: '',
        price: '',
        url: '',
      })
    } catch {
      // handled by mutation toast
    }
  }

  const handleRecurringSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!recurringForm.name.trim()) return
    const amountValue = parseFloat(recurringForm.amount || '0')
    const chargeDate = recurringForm.chargeDate.trim() || undefined

    try {
      await onAddRecurringCost({
        name: recurringForm.name.trim(),
        amount: Number.isNaN(amountValue) ? 0 : amountValue,
        startDate: chargeDate,
      })
      setRecurringForm({
        name: '',
        amount: '',
        chargeDate: '',
      })
    } catch {
      // handled by mutation toast
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-coral via-orange-500 to-orange-600 text-white">
            <PiggyBank className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Burn & Runway
            </p>
            <h2 className="text-xl font-semibold text-white">
              Keep {project.name} funded with clarity
            </h2>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <SummaryCard
            title="Monthly Burn"
            value={formatCurrency(burnCurrency, totalMonthlyBurn)}
            description="Calculated from recurring costs below."
          />
          <SummaryCard
            title="Wishlist Total"
            value={formatCurrency(wishlistCurrency, wishlistTotal)}
            description="Investments you’re saving for."
          />
          <SummaryCard
            title="Runway Notes"
            value="Keep tabs on funding events."
            description="Use the notes area to log cash infusions or projections."
            compact
          />
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur">
        <div className="flex flex-col gap-6 xl:flex-row">
          <div className="flex flex-1 flex-col gap-4">
            <SectionHeader
              icon={<Coins className="h-5 w-5" />}
              title="Business Wishlist"
              subtitle="What investments are you aiming to afford?"
            />

            <form onSubmit={handleWishlistSubmit} className="grid gap-3 md:grid-cols-2">
              <FloatingInput
                label="Item name"
                value={wishlistForm.title}
                onChange={(value) => setWishlistForm((prev) => ({ ...prev, title: value }))}
                required
              />
              <FloatingInput
                label="Price (USD)"
                type="number"
                value={wishlistForm.price}
                onChange={(value) => setWishlistForm((prev) => ({ ...prev, price: value }))}
                min={0}
                step="0.01"
                inputMode="decimal"
              />
              <FloatingInput
                label="Link (optional)"
                value={wishlistForm.url}
                onChange={(value) => setWishlistForm((prev) => ({ ...prev, url: value }))}
                autoComplete="off"
              />
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingWishlist}
                  className="rounded-lg bg-gradient-to-r from-coral to-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-coral/30 transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Add wishlist item
                </button>
              </div>
            </form>

            <WishlistList
              items={wishlist}
              onRemove={onDeleteWishlistItem}
              onReorder={onReorderWishlist}
              disabled={isReorderingWishlist || isSavingWishlist}
            />
          </div>

          <aside className="w-full max-w-lg space-y-4">
            <SectionHeader
              icon={<Briefcase className="h-4 w-4" />}
              title="Recurring Costs"
              subtitle="Monthly USD by default. Add a charge date if you want a reminder."
            />

            <form onSubmit={handleRecurringSubmit} className="space-y-3 rounded-xl border border-white/10 bg-black/35 p-4">
              <FloatingInput
                label="Cost name"
                value={recurringForm.name}
                onChange={(value) => setRecurringForm((prev) => ({ ...prev, name: value }))}
                required
              />
              <FloatingInput
                label="Monthly price (USD)"
                type="number"
                value={recurringForm.amount}
                onChange={(value) => setRecurringForm((prev) => ({ ...prev, amount: value }))}
                min={0}
                step="0.01"
                inputMode="decimal"
              />
              <FloatingInput
                label="Charged on (optional date)"
                type="date"
                value={recurringForm.chargeDate}
                onChange={(value) => setRecurringForm((prev) => ({ ...prev, chargeDate: value }))}
              />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingRecurring}
                className="rounded-full bg-gradient-to-r from-coral to-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-coral/30 transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Add recurring cost
              </button>
            </div>
            </form>

            <RecurringCostList items={recurringCosts} onRemove={onDeleteRecurringCost} />
          </aside>
        </div>
      </section>
    </div>
  )
}

function SummaryCard(props: { title: string; value: string; description: string; compact?: boolean }) {
  const { title, value, description, compact } = props
  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">{title}</p>
      <p className={`mt-3 font-black tracking-tight text-white ${compact ? 'text-lg' : 'text-2xl'}`}>{value}</p>
      <p className="mt-2 text-xs text-white/60">{description}</p>
    </div>
  )
}

function SectionHeader(props: { icon: ReactNode; title: string; subtitle: string }) {
  const { icon, title, subtitle } = props
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">{title}</p>
        <p className="text-sm text-white/70">{subtitle}</p>
      </div>
    </div>
  )
}

function WishlistList(props: {
  items: BusinessWishlistItem[]
  onRemove: (id: string) => void
  onReorder: (orderedIds: string[]) => void
  disabled: boolean
}) {
  const { items, onRemove, onReorder, disabled } = props
  const [localItems, setLocalItems] = useState(items)
  const [draggedId, setDraggedId] = useState<string | null>(null)

  useEffect(() => {
    if (!draggedId) {
      setLocalItems(items)
    }
  }, [items, draggedId])

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-black/25 p-5 text-sm text-white/60">
        Nothing here yet — add the investments that would create leverage.
      </div>
    )
  }

  const handleDragStart = (event: React.DragEvent<HTMLLIElement>, id: string) => {
    if (disabled) return
    setDraggedId(id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (event: React.DragEvent<HTMLLIElement>, targetId: string) => {
    event.preventDefault()
    if (!draggedId || draggedId === targetId) return
    setLocalItems((prev) => reorderById(prev, draggedId, targetId))
  }

  const finalizeOrder = () => {
    if (!draggedId) return
    const orderedIds = localItems.map((item) => item.id)
    const currentIds = items.map((item) => item.id)
    setDraggedId(null)
    if (!arraysEqual(orderedIds, currentIds)) {
      onReorder(orderedIds)
    } else {
      setLocalItems(items)
    }
  }

  const handleDrop = (event: React.DragEvent<HTMLLIElement>) => {
    event.preventDefault()
    finalizeOrder()
  }

  const handleDragEnd = () => {
    finalizeOrder()
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-3">
      <ul className="space-y-2">
        {localItems.map((item, index) => (
          <li
            key={item.id}
            draggable={!disabled}
            onDragStart={(event) => handleDragStart(event, item.id)}
            onDragOver={(event) => handleDragOver(event, item.id)}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-sm text-white transition-colors hover:border-coral/40"
          >
            <span className={`${disabled ? 'cursor-default text-white/20' : 'cursor-grab text-white/30'}`}>☰</span>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/40">#{index + 1}</span>
                  <p className="font-semibold text-white">{item.title}</p>
                </div>
                <p className="text-xs text-white/70">{formatCurrency(item.currency || 'USD', item.price)}</p>
              </div>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-coral/80 hover:text-white"
                >
                  View link
                </a>
              )}
            </div>
            <button
              onClick={() => onRemove(item.id)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-white/50 transition-colors hover:border-red-400/40 hover:text-red-300"
              aria-label="Delete wishlist item"
              type="button"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function reorderById<T extends { id: string }>(list: T[], draggedId: string | null, targetId: string) {
  if (!draggedId) return list
  const result = [...list]
  const from = result.findIndex((item) => item.id === draggedId)
  const to = result.findIndex((item) => item.id === targetId)
  if (from === -1 || to === -1) return list
  const [moved] = result.splice(from, 1)
  result.splice(to, 0, moved)
  return result
}

function arraysEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false
  return a.every((value, index) => value === b[index])
}

function RecurringCostList(props: {
  items: RecurringCost[]
  onRemove: (id: string) => void
}) {
  const { items, onRemove } = props

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-black/25 p-5 text-xs text-white/60">
        No recurring costs yet. Log subscriptions to keep burn visible.
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-3">
      <ul className="divide-y divide-white/10 text-sm text-white/80">
        {items.map((cost) => (
          <li key={cost.id} className="flex items-center justify-between gap-3 py-3">
            <div className="flex flex-col">
              <span className="font-semibold text-white">{cost.name}</span>
              <span className="text-xs text-white/60">{formatCurrency(cost.currency || 'USD', cost.amount)} • monthly</span>
              {cost.startDate && (
                <span className="text-[10px] uppercase tracking-[0.25em] text-white/35">
                  Charged {new Date(cost.startDate).toLocaleDateString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-emerald-300/80">
                {formatCurrency(cost.currency || 'USD', cost.amountMonthly)}
              </span>
              <button
                onClick={() => onRemove(cost.id)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-white/50 transition-colors hover:border-red-400/40 hover:text-red-300"
                aria-label="Delete recurring cost"
                type="button"
              >
                <MinusCircle className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
