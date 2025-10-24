import { Project } from '@/components/types'

// ============================================
// DEPRECATION NOTICE
// ============================================
// This file is NO LONGER USED in the application!
// All projects are now loaded from Supabase database.
//
// - The home page (/app/home/page.tsx) now uses real projects from database
// - The main page (/app/page.tsx) uses real projects from database
// - Tool library moved to lib/toolLibrary.ts
//
// These example projects are kept for reference only.
// ============================================

/*
// Predefined Tool Library
export const toolLibrary: Tool[] = [
  // Communications
  { id: 'twilio', name: 'Twilio', category: 'communications', connected: false },
  { id: 'slack', name: 'Slack', category: 'communications', connected: false },
  { id: 'gmail', name: 'Gmail', category: 'communications', connected: false },
  { id: 'zoom', name: 'Zoom', category: 'communications', connected: false },
  { id: 'whatsapp', name: 'WhatsApp Business', category: 'communications', connected: false },
  { id: 'discord', name: 'Discord', category: 'communications', connected: false },
  { id: 'telegram', name: 'Telegram', category: 'communications', connected: false },
  { id: 'teams', name: 'Microsoft Teams', category: 'communications', connected: false },
  
  // Payments
  { id: 'stripe', name: 'Stripe', category: 'payments', connected: false },
  { id: 'paypal', name: 'PayPal', category: 'payments', connected: false },
  { id: 'square', name: 'Square', category: 'payments', connected: false },
  { id: 'quickbooks', name: 'QuickBooks', category: 'payments', connected: false },
  { id: 'wave', name: 'Wave', category: 'payments', connected: false },
  { id: 'plaid', name: 'Plaid', category: 'payments', connected: false },
  { id: 'braintree', name: 'Braintree', category: 'payments', connected: false },
  
  // Marketing / CRM
  { id: 'mailchimp', name: 'Mailchimp', category: 'marketing', connected: false },
  { id: 'hubspot', name: 'HubSpot', category: 'marketing', connected: false },
  { id: 'activecampaign', name: 'ActiveCampaign', category: 'marketing', connected: false },
  { id: 'pipedrive', name: 'Pipedrive', category: 'marketing', connected: false },
  { id: 'googleads', name: 'Google Ads', category: 'marketing', connected: false },
  { id: 'salesforce', name: 'Salesforce', category: 'marketing', connected: false },
  { id: 'sendinblue', name: 'Sendinblue', category: 'marketing', connected: false },
  { id: 'convertkit', name: 'ConvertKit', category: 'marketing', connected: false },
  
  // Socials
  { id: 'instagram', name: 'Instagram', category: 'socials', connected: false },
  { id: 'twitter', name: 'X (Twitter)', category: 'socials', connected: false },
  { id: 'linkedin', name: 'LinkedIn', category: 'socials', connected: false },
  { id: 'tiktok', name: 'TikTok', category: 'socials', connected: false },
  { id: 'youtube', name: 'YouTube', category: 'socials', connected: false },
  { id: 'threads', name: 'Threads', category: 'socials', connected: false },
  { id: 'facebook', name: 'Facebook', category: 'socials', connected: false },
  { id: 'pinterest', name: 'Pinterest', category: 'socials', connected: false },
  
  // Logistics / Ops
  { id: 'notion', name: 'Notion', category: 'logistics', connected: false },
  { id: 'airtable', name: 'Airtable', category: 'logistics', connected: false },
  { id: 'asana', name: 'Asana', category: 'logistics', connected: false },
  { id: 'clickup', name: 'ClickUp', category: 'logistics', connected: false },
  { id: 'trello', name: 'Trello', category: 'logistics', connected: false },
  { id: 'gcalendar', name: 'Google Calendar', category: 'logistics', connected: false },
  { id: 'monday', name: 'Monday.com', category: 'logistics', connected: false },
  { id: 'jira', name: 'Jira', category: 'logistics', connected: false },
  
  // Design / Interface
  { id: 'figma', name: 'Figma', category: 'design', connected: false },
  { id: 'framer', name: 'Framer', category: 'design', connected: false },
  { id: 'webflow', name: 'Webflow', category: 'design', connected: false },
  { id: 'canva', name: 'Canva', category: 'design', connected: false },
  { id: 'photoshop', name: 'Photoshop', category: 'design', connected: false },
  { id: 'sketch', name: 'Sketch', category: 'design', connected: false },
  { id: 'invision', name: 'InVision', category: 'design', connected: false },
  
  // AI / Automation
  { id: 'openai', name: 'OpenAI', category: 'ai', connected: false },
  { id: 'zapier', name: 'Zapier', category: 'ai', connected: false },
  { id: 'n8n', name: 'n8n', category: 'ai', connected: false },
  { id: 'make', name: 'Make (Integromat)', category: 'ai', connected: false },
  { id: 'anthropic', name: 'Anthropic', category: 'ai', connected: false },
  { id: 'replit', name: 'Replit', category: 'ai', connected: false },
  { id: 'midjourney', name: 'Midjourney', category: 'ai', connected: false },
  
  // Analytics
  { id: 'googleanalytics', name: 'Google Analytics', category: 'analytics', connected: false },
  { id: 'mixpanel', name: 'Mixpanel', category: 'analytics', connected: false },
  { id: 'hotjar', name: 'Hotjar', category: 'analytics', connected: false },
  { id: 'amplitude', name: 'Amplitude', category: 'analytics', connected: false },
  { id: 'segment', name: 'Segment', category: 'analytics', connected: false },
  { id: 'posthog', name: 'PostHog', category: 'analytics', connected: false },
]
*/

export const projects: Project[] = [
  {
    id: 'p1',
    name: 'Atlas',
    status: 'Building',
    color: '#8b5cf6',
    emoji: '🗺️',
    missionStatement: 'Mapping the journey from idea to launch with clarity and focus',
    timeline: [
      { id: 't1', date: '2025-10-01', text: 'Initial concept and wireframes' },
      { id: 't2', date: '2025-10-05', text: 'Scaffolded Next.js + Tailwind' },
    ],
    tasks: [
      { id: 'a1', title: 'Design logo', done: false, due: '2025-10-12' },
      { id: 'a2', title: 'Set up auth (future)', done: false },
      { id: 'a3', title: 'Create color system', done: true, completedAt: '2025-10-03' },
      { id: 'a4', title: 'Landing hero section', done: true, completedAt: '2025-10-05' },
      { id: 'a5', title: 'Navbar interactions', done: true, completedAt: '2025-10-06' },
    ],
    notes: [
      { id: 'n1', text: 'Keep UI minimal and premium.', createdAt: '2025-10-06' },
    ],
    stack: [
      {
        id: 'layer1',
        name: 'Communications',
        color: '#7BAAF7',
        emoji: '💬',
        tools: [
          { id: 'twilio-1', name: 'Twilio', category: 'communications', connected: true },
          { id: 'slack-1', name: 'Slack', category: 'communications', connected: false },
        ]
      },
      {
        id: 'layer2',
        name: 'Payments',
        color: '#10B981',
        emoji: '💳',
        tools: [
          { id: 'stripe-1', name: 'Stripe', category: 'payments', connected: true },
        ]
      },
      {
        id: 'layer3',
        name: 'Marketing',
        color: '#F59E0B',
        emoji: '📧',
        tools: [
          { id: 'mailchimp-1', name: 'Mailchimp', category: 'marketing', connected: true },
        ]
      },
    ],
    priorities: [
      { id: 'pr1', text: 'Launch beta version by end of month', type: 'priority', order: 0 },
      { id: 'pr2', text: 'Get feedback from 5 early users', type: 'priority', order: 1 },
      { id: 'td1', text: 'Set up analytics tracking', type: 'todo', order: 0 },
      { id: 'td2', text: 'Write documentation for API', type: 'todo', order: 1 },
      { id: 'td3', text: 'Create social media assets', type: 'todo', order: 2 },
    ],
    completedPriorities: []
  },
  {
    id: 'p2',
    name: 'Citrus CRM',
    status: 'Idea',
    color: '#f59e0b',
    emoji: '🍊',
    missionStatement: 'Fresh approach to customer relationships for small businesses',
    timeline: [
      { id: 't3', date: '2025-09-12', text: 'Brainstorming customer segments' },
    ],
    tasks: [
      { id: 'a6', title: 'Validate with 3 users', done: false },
      { id: 'a7', title: 'Define MVP feature set', done: true, completedAt: '2025-10-04' },
      { id: 'a8', title: 'Pick brand color', done: true, completedAt: '2025-10-06' },
    ],
    notes: [],
    stack: [
      {
        id: 'layer4',
        name: 'Automation',
        color: '#8B5CF6',
        emoji: '⚡',
        tools: [
          { id: 'zapier-1', name: 'Zapier', category: 'ai', connected: false },
        ]
      },
    ],
    priorities: [
      { id: 'pr3', text: 'Talk to 10 potential customers', type: 'priority', order: 0 },
      { id: 'td4', text: 'Research competitor pricing', type: 'todo', order: 0 },
      { id: 'td5', text: 'Create landing page mockup', type: 'todo', order: 1 },
    ],
    completedPriorities: []
  },
]

