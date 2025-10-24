/**
 * Global Tool Library
 * 
 * Hardcoded list of available tools and services.
 * Easy to add new tools - just add a new object to the appropriate category array!
 */

export interface ToolDefinition {
  id: string          // Unique identifier (lowercase, no spaces)
  name: string        // Display name
  category: string    // Category identifier
  logo?: string       // Optional logo URL or path
}

// ============================================
// TOOL CATEGORIES
// ============================================

export const TOOL_CATEGORIES = {
  communications: 'Communications',
  payments: 'Payments',
  marketing: 'Marketing / CRM',
  socials: 'Social Media',
  logistics: 'Logistics / Ops',
  design: 'Design / Interface',
  ai: 'AI / Automation',
  analytics: 'Analytics',
} as const

export type ToolCategory = keyof typeof TOOL_CATEGORIES

// ============================================
// TOOLS BY CATEGORY
// ============================================

const communications: ToolDefinition[] = [
  { id: 'twilio', name: 'Twilio', category: 'communications' },
  { id: 'slack', name: 'Slack', category: 'communications' },
  { id: 'gmail', name: 'Gmail', category: 'communications' },
  { id: 'zoom', name: 'Zoom', category: 'communications' },
  { id: 'whatsapp', name: 'WhatsApp Business', category: 'communications' },
  { id: 'discord', name: 'Discord', category: 'communications' },
  { id: 'telegram', name: 'Telegram', category: 'communications' },
  { id: 'teams', name: 'Microsoft Teams', category: 'communications' },
]

const payments: ToolDefinition[] = [
  { id: 'stripe', name: 'Stripe', category: 'payments' },
  { id: 'paypal', name: 'PayPal', category: 'payments' },
  { id: 'square', name: 'Square', category: 'payments' },
  { id: 'quickbooks', name: 'QuickBooks', category: 'payments' },
  { id: 'wave', name: 'Wave', category: 'payments' },
  { id: 'plaid', name: 'Plaid', category: 'payments' },
  { id: 'braintree', name: 'Braintree', category: 'payments' },
]

const marketing: ToolDefinition[] = [
  { id: 'mailchimp', name: 'Mailchimp', category: 'marketing' },
  { id: 'hubspot', name: 'HubSpot', category: 'marketing' },
  { id: 'activecampaign', name: 'ActiveCampaign', category: 'marketing' },
  { id: 'pipedrive', name: 'Pipedrive', category: 'marketing' },
  { id: 'googleads', name: 'Google Ads', category: 'marketing' },
  { id: 'salesforce', name: 'Salesforce', category: 'marketing' },
  { id: 'sendinblue', name: 'Sendinblue', category: 'marketing' },
  { id: 'convertkit', name: 'ConvertKit', category: 'marketing' },
]

const socials: ToolDefinition[] = [
  { id: 'instagram', name: 'Instagram', category: 'socials' },
  { id: 'twitter', name: 'X (Twitter)', category: 'socials' },
  { id: 'linkedin', name: 'LinkedIn', category: 'socials' },
  { id: 'tiktok', name: 'TikTok', category: 'socials' },
  { id: 'youtube', name: 'YouTube', category: 'socials' },
  { id: 'threads', name: 'Threads', category: 'socials' },
  { id: 'facebook', name: 'Facebook', category: 'socials' },
  { id: 'pinterest', name: 'Pinterest', category: 'socials' },
]

const logistics: ToolDefinition[] = [
  { id: 'notion', name: 'Notion', category: 'logistics' },
  { id: 'airtable', name: 'Airtable', category: 'logistics' },
  { id: 'asana', name: 'Asana', category: 'logistics' },
  { id: 'clickup', name: 'ClickUp', category: 'logistics' },
  { id: 'trello', name: 'Trello', category: 'logistics' },
  { id: 'gcalendar', name: 'Google Calendar', category: 'logistics' },
  { id: 'monday', name: 'Monday.com', category: 'logistics' },
  { id: 'jira', name: 'Jira', category: 'logistics' },
]

const design: ToolDefinition[] = [
  { id: 'figma', name: 'Figma', category: 'design' },
  { id: 'framer', name: 'Framer', category: 'design' },
  { id: 'webflow', name: 'Webflow', category: 'design' },
  { id: 'canva', name: 'Canva', category: 'design' },
  { id: 'photoshop', name: 'Photoshop', category: 'design' },
  { id: 'sketch', name: 'Sketch', category: 'design' },
  { id: 'invision', name: 'InVision', category: 'design' },
]

const ai: ToolDefinition[] = [
  { id: 'openai', name: 'OpenAI', category: 'ai' },
  { id: 'zapier', name: 'Zapier', category: 'ai' },
  { id: 'n8n', name: 'n8n', category: 'ai' },
  { id: 'make', name: 'Make (Integromat)', category: 'ai' },
  { id: 'anthropic', name: 'Anthropic', category: 'ai' },
  { id: 'replit', name: 'Replit', category: 'ai' },
  { id: 'midjourney', name: 'Midjourney', category: 'ai' },
]

const analytics: ToolDefinition[] = [
  { id: 'googleanalytics', name: 'Google Analytics', category: 'analytics' },
  { id: 'mixpanel', name: 'Mixpanel', category: 'analytics' },
  { id: 'hotjar', name: 'Hotjar', category: 'analytics' },
  { id: 'amplitude', name: 'Amplitude', category: 'analytics' },
  { id: 'segment', name: 'Segment', category: 'analytics' },
  { id: 'posthog', name: 'PostHog', category: 'analytics' },
]

// ============================================
// EXPORTS
// ============================================

/**
 * Complete tool library - all tools in one array
 */
export const toolLibrary: ToolDefinition[] = [
  ...communications,
  ...payments,
  ...marketing,
  ...socials,
  ...logistics,
  ...design,
  ...ai,
  ...analytics,
]

/**
 * Tools organized by category
 */
export const toolsByCategory = {
  communications,
  payments,
  marketing,
  socials,
  logistics,
  design,
  ai,
  analytics,
}

/**
 * Get a tool by its ID
 */
export function getToolById(id: string): ToolDefinition | undefined {
  return toolLibrary.find(tool => tool.id === id)
}

/**
 * Get all tools in a category
 */
export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return toolsByCategory[category] || []
}

/**
 * Search tools by name or category
 */
export function searchTools(query: string): ToolDefinition[] {
  const lowerQuery = query.toLowerCase()
  return toolLibrary.filter(tool => 
    tool.name.toLowerCase().includes(lowerQuery) ||
    tool.category.toLowerCase().includes(lowerQuery)
  )
}

// ============================================
// HOW TO ADD NEW TOOLS
// ============================================
/*

To add a new tool:

1. Find the appropriate category array above (or create a new one)
2. Add a new object to the array:

   { id: 'your-tool-id', name: 'Your Tool Name', category: 'category-name' }

3. If creating a new category:
   - Add it to TOOL_CATEGORIES
   - Create a new array
   - Add the array to toolsByCategory and toolLibrary

Example - Adding Shopify to payments:

const payments: ToolDefinition[] = [
  { id: 'stripe', name: 'Stripe', category: 'payments' },
  { id: 'shopify', name: 'Shopify', category: 'payments' },  // ← NEW
  ...rest
]

That's it! The tool will now appear in your app.

*/
