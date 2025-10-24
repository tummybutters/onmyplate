export interface DefaultLayerConfig {
  name: string
  color: string
  emoji?: string
}

export const DEFAULT_STACK_LAYERS: DefaultLayerConfig[] = [
  {
    name: 'AI & Automation',
    color: '#8B5CF6',
    emoji: '⚡',
  },
  {
    name: 'Socials',
    color: '#F97316',
    emoji: '📣',
  },
  {
    name: 'Data & Analytics',
    color: '#06B6D4',
    emoji: '📊',
  },
  {
    name: 'Core Infrastructure',
    color: '#7BAAF7',
    emoji: '🛠️',
  },
]
