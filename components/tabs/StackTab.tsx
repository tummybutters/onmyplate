"use client"
import { Layer, Tool } from '../types'
import { useEffect, useRef, useState } from 'react'
import { Plus, Check, MoreVertical, ChevronDown, Trash2 } from 'lucide-react'
import { toolLibrary, type ToolDefinition } from '@/lib/toolLibrary'

interface StackTabProps {
  layers: Layer[]
  websiteUrl?: string
  isUpdatingWebsite?: boolean
  isRemovingTool?: boolean
  onAddLayer: (name: string, color: string, emoji?: string) => void
  onAddTool: (layerId: string, tool: Tool) => void
  onToggleConnection: (layerId: string, toolId: string) => void
  onUpdateWebsite: (websiteUrl: string | null) => void
  onRemoveTool: (layerId: string, toolId: string) => void
}

function ensureHasProtocol(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  return `https://${trimmed}`
}

export default function StackTab({
  layers,
  websiteUrl,
  isUpdatingWebsite,
  isRemovingTool,
  onAddLayer,
  onAddTool,
  onToggleConnection,
  onUpdateWebsite,
  onRemoveTool,
}: StackTabProps) {
  const [showAddLayerModal, setShowAddLayerModal] = useState(false)
  const [showAddToolModal, setShowAddToolModal] = useState(false)
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null)
  const [websiteInput, setWebsiteInput] = useState(websiteUrl ?? '')
  const [isEditingWebsite, setIsEditingWebsite] = useState(!websiteUrl)
  const [showWebsiteMenu, setShowWebsiteMenu] = useState(false)
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setWebsiteInput(websiteUrl ?? '')
    setIsEditingWebsite(!websiteUrl)
    setIsPreviewCollapsed(false)
  }, [websiteUrl])

  useEffect(() => {
    function handleClickAway(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowWebsiteMenu(false)
      }
    }
    if (showWebsiteMenu) {
      document.addEventListener('mousedown', handleClickAway)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickAway)
    }
  }, [showWebsiteMenu])

  const openAddToolModal = (layerId: string) => {
    setActiveLayerId(layerId)
    setShowAddToolModal(true)
  }

  const currentNormalizedUrl = websiteUrl ? ensureHasProtocol(websiteUrl) : ''
  const trimmedInput = websiteInput.trim()
  const normalizedInput = trimmedInput ? ensureHasProtocol(trimmedInput) : ''
  const hasInput = trimmedInput.length > 0
  const hasExisting = currentNormalizedUrl.length > 0
  const isDifferent = hasInput ? normalizedInput !== currentNormalizedUrl : hasExisting
  const canSubmit = isDifferent && !(isUpdatingWebsite ?? false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    onUpdateWebsite(hasInput ? normalizedInput : null)
  }

  function handleClear() {
    if (!hasExisting || (isUpdatingWebsite ?? false)) return
    setWebsiteInput('')
    onUpdateWebsite(null)
    setShowWebsiteMenu(false)
    setIsEditingWebsite(true)
  }

  function handleStartEditing() {
    setWebsiteInput(websiteUrl ?? '')
    setIsEditingWebsite(true)
    setShowWebsiteMenu(false)
  }

  function handleCancelEdit() {
    setWebsiteInput(websiteUrl ?? '')
    setIsEditingWebsite(false)
  }

  return (
    <div className="space-y-3">
      {/* Website preview configuration */}
      <div className="rounded-xl border border-white/10 bg-[#121212] p-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsPreviewCollapsed(prev => !prev)}
            className="inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold text-white transition-smooth hover:bg-white/5"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isPreviewCollapsed ? '-rotate-90' : ''}`}
            />
            Website Preview
          </button>
          {hasExisting && !isEditingWebsite && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setShowWebsiteMenu(prev => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 transition-smooth"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {showWebsiteMenu && (
                <div className="absolute right-0 top-10 w-40 rounded-md border border-white/10 bg-[#1a1a1a] p-1 shadow-lg shadow-black/40">
                  <button
                    type="button"
                    onClick={handleStartEditing}
                    className="w-full rounded px-3 py-2 text-left text-xs text-white/80 hover:bg-white/5 transition-smooth"
                  >
                    Change URL
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="w-full rounded px-3 py-2 text-left text-xs text-red-300/90 hover:bg-red-500/10 transition-smooth"
                    disabled={isUpdatingWebsite}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {isPreviewCollapsed ? null : isEditingWebsite ? (
          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <div className="flex-1">
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 focus-within:border-white/30 transition-smooth">
                  <span className="text-xs uppercase tracking-wide text-white/40">URL</span>
                  <input
                    type="url"
                    value={websiteInput}
                    onChange={(e) => setWebsiteInput(e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
                    autoComplete="url"
                    inputMode="url"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              {hasExisting && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-white/60 hover:bg-white/5 transition-smooth"
                  disabled={isUpdatingWebsite}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={!canSubmit}
                className="rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-smooth hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {(isUpdatingWebsite ?? false) ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        ) : currentNormalizedUrl ? (
          <div className="mt-3 rounded-lg border border-white/10 bg-black/40 p-3 md:p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-white/40">
                Live preview
              </span>
              <a
                href={currentNormalizedUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-white/60 hover:text-white"
              >
                Open in new tab
              </a>
            </div>
            <div className="relative overflow-hidden rounded-md border border-white/10 bg-black">
              <iframe
                key={currentNormalizedUrl}
                src={currentNormalizedUrl}
                title="Project website preview"
                className="h-[224px] w-full"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                loading="lazy"
              />
            </div>
            <p className="mt-2 text-[11px] text-white/40">
              Some sites block embedding; if the preview stays blank, open it in a new tab.
            </p>
          </div>
        ) : null}
      </div>

      {layers.map((layer) => (
        <div 
          key={layer.id} 
          className="rounded-lg border border-white/10 p-3 transition-smooth"
          style={{ 
            backgroundColor: `${layer.color}08`,
            borderColor: `${layer.color}40`
          }}
        >
          {/* Layer Header */}
          <div className="flex items-center gap-2 mb-2">
            {layer.emoji && <span className="text-sm">{layer.emoji}</span>}
            <h3 className="text-sm font-medium text-white">{layer.name}</h3>
            <div 
              className="w-2 h-2 rounded-full ml-auto"
              style={{ backgroundColor: layer.color }}
            />
          </div>

          {/* Tools - Horizontal scroll */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {layer.tools.map((tool) => (
              <div
                key={tool.id}
                className="flex items-center gap-1 flex-shrink-0"
              >
                <button
                  onClick={() => onToggleConnection(layer.id, tool.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md border bg-white/5 text-white/80 text-xs whitespace-nowrap transition-smooth hover:bg-white/10 ${
                    tool.connected 
                      ? 'border-white/30 shadow-lg' 
                      : 'border-white/10'
                  }`}
                  style={tool.connected ? {
                    boxShadow: `0 0 15px ${layer.color}30`
                  } : {}}
                >
                  <span>{tool.name}</span>
                  {tool.connected && (
                    <Check className="h-3 w-3 text-white/70 flex-shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemoveTool(layer.id, tool.id)
                  }}
                  aria-label={`Remove ${tool.name}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent bg-transparent text-white/40 transition-smooth hover:text-red-300 hover:bg-red-500/10"
                  disabled={isRemovingTool}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            
            {/* Add Tool Button */}
            <button
              onClick={() => openAddToolModal(layer.id)}
              className="flex items-center gap-1 px-3 py-2 rounded-md border border-dashed border-white/20 bg-white/5 text-white/50 text-xs hover:bg-white/10 hover:border-white/40 hover:text-white/70 transition-smooth flex-shrink-0"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>
        </div>
      ))}

      {/* Add Layer Button */}
      <button
        onClick={() => setShowAddLayerModal(true)}
        className="w-full flex items-center justify-center h-10 rounded-lg border border-dashed border-white/20 bg-white/5 text-white/60 hover:bg-white/10 hover:border-white/40 hover:text-white/80 transition-smooth text-sm"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Layer
      </button>

      {/* Add Layer Modal */}
      {showAddLayerModal && (
        <AddLayerModal
          onClose={() => setShowAddLayerModal(false)}
          onAdd={(name, color, emoji) => {
            onAddLayer(name, color, emoji)
            setShowAddLayerModal(false)
          }}
        />
      )}

      {/* Add Tool Modal */}
      {showAddToolModal && activeLayerId && (
        <AddToolModal
          layerId={activeLayerId}
          onClose={() => {
            setShowAddToolModal(false)
            setActiveLayerId(null)
          }}
          onAdd={(tool) => {
            if (activeLayerId) {
              onAddTool(activeLayerId, tool)
            }
            setShowAddToolModal(false)
            setActiveLayerId(null)
          }}
        />
      )}
    </div>
  )
}

// Add Layer Modal Component
function AddLayerModal({ onClose, onAdd }: { 
  onClose: () => void
  onAdd: (name: string, color: string, emoji?: string) => void 
}) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#7BAAF7')
  const [emoji, setEmoji] = useState('')

  const predefinedColors = [
    '#7BAAF7', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', 
    '#EC4899', '#14B8A6', '#F97316', '#06B6D4', '#84CC16'
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onAdd(name.trim(), color, emoji.trim() || undefined)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-white mb-4">Add New Layer</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white/70 mb-2">Layer Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Communications, AI Tools"
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-smooth"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm text-white/70 mb-2">Emoji (Optional)</label>
            <input
              type="text"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="💬"
              maxLength={2}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-smooth"
            />
          </div>

          <div>
            <label className="block text-sm text-white/70 mb-2">Color</label>
            <div className="grid grid-cols-5 gap-2">
              {predefinedColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-10 rounded-lg transition-smooth ${
                    color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#1a1a1a]' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-white/70 hover:bg-white/5 transition-smooth"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Layer
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Add Tool Modal Component
function AddToolModal({ layerId, onClose, onAdd }: { 
  layerId: string
  onClose: () => void
  onAdd: (tool: Tool) => void 
}) {
  const [search, setSearch] = useState('')
  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customCategory, setCustomCategory] = useState('other')

  // Import tool library
  // Simple fuzzy search implementation
  const filteredTools = search.trim() 
    ? toolLibrary.filter((tool: ToolDefinition) => 
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.category.toLowerCase().includes(search.toLowerCase())
      )
    : toolLibrary.slice(0, 20) // Show first 20 by default

  const handleAddTool = (tool: ToolDefinition) => {
    const newTool: Tool = {
      id: tool.id,
      name: tool.name,
      category: tool.category,
      connected: false,
      logo: tool.logo,
    }
    onAdd(newTool)
  }

  const handleAddCustomTool = (e: React.FormEvent) => {
    e.preventDefault()
    if (customName.trim()) {
      const newTool: Tool = {
        id: `custom-${Date.now()}`,
        name: customName.trim(),
        category: customCategory,
        connected: false
      }
      onAdd(newTool)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] flex flex-col">
        <h3 className="text-lg font-semibold text-white mb-4">Add Tool</h3>
        
        {!showCustomForm ? (
          <>
            {/* Search Input */}
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tools..."
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-smooth mb-4"
              autoFocus
            />

            {/* Tools List */}
            <div className="flex-1 overflow-y-auto space-y-2 mb-4">
              {filteredTools.map((tool: ToolDefinition) => (
                <button
                  key={tool.id}
                  onClick={() => handleAddTool(tool)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white hover:bg-white/10 transition-smooth text-left"
                >
                  <div>
                    <div className="font-medium">{tool.name}</div>
                    <div className="text-xs text-white/50 capitalize">{tool.category}</div>
                  </div>
                  <Plus className="h-5 w-5 text-white/50" />
                </button>
              ))}
              
              {filteredTools.length === 0 && (
                <div className="text-center text-white/50 py-8">
                  No tools found
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-white/70 hover:bg-white/5 transition-smooth"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowCustomForm(true)}
                className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-smooth"
              >
                Add Custom Tool
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Custom Tool Form */}
            <form onSubmit={handleAddCustomTool} className="space-y-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">Tool Name</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., My Custom Tool"
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-smooth"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">Category</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 transition-smooth"
                >
                  <option value="communications">Communications</option>
                  <option value="payments">Payments</option>
                  <option value="marketing">Marketing</option>
                  <option value="socials">Socials</option>
                  <option value="logistics">Logistics</option>
                  <option value="design">Design</option>
                  <option value="ai">AI / Automation</option>
                  <option value="analytics">Analytics</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-white/70 hover:bg-white/5 transition-smooth"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!customName.trim()}
                  className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Tool
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
