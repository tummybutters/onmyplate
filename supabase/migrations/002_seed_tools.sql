-- Seed tools library
-- This populates the global tools reference table

INSERT INTO tools (id, name, category) VALUES
  -- Communications
  ('twilio', 'Twilio', 'communications'),
  ('slack', 'Slack', 'communications'),
  ('gmail', 'Gmail', 'communications'),
  ('zoom', 'Zoom', 'communications'),
  ('whatsapp', 'WhatsApp Business', 'communications'),
  ('discord', 'Discord', 'communications'),
  ('telegram', 'Telegram', 'communications'),
  ('teams', 'Microsoft Teams', 'communications'),
  
  -- Payments
  ('stripe', 'Stripe', 'payments'),
  ('paypal', 'PayPal', 'payments'),
  ('square', 'Square', 'payments'),
  ('quickbooks', 'QuickBooks', 'payments'),
  ('wave', 'Wave', 'payments'),
  ('plaid', 'Plaid', 'payments'),
  ('braintree', 'Braintree', 'payments'),
  
  -- Marketing / CRM
  ('mailchimp', 'Mailchimp', 'marketing'),
  ('hubspot', 'HubSpot', 'marketing'),
  ('activecampaign', 'ActiveCampaign', 'marketing'),
  ('pipedrive', 'Pipedrive', 'marketing'),
  ('googleads', 'Google Ads', 'marketing'),
  ('salesforce', 'Salesforce', 'marketing'),
  ('sendinblue', 'Sendinblue', 'marketing'),
  ('convertkit', 'ConvertKit', 'marketing'),
  
  -- Socials
  ('instagram', 'Instagram', 'socials'),
  ('twitter', 'X (Twitter)', 'socials'),
  ('linkedin', 'LinkedIn', 'socials'),
  ('tiktok', 'TikTok', 'socials'),
  ('youtube', 'YouTube', 'socials'),
  ('threads', 'Threads', 'socials'),
  ('facebook', 'Facebook', 'socials'),
  ('pinterest', 'Pinterest', 'socials'),
  
  -- Logistics / Ops
  ('notion', 'Notion', 'logistics'),
  ('airtable', 'Airtable', 'logistics'),
  ('asana', 'Asana', 'logistics'),
  ('clickup', 'ClickUp', 'logistics'),
  ('trello', 'Trello', 'logistics'),
  ('gcalendar', 'Google Calendar', 'logistics'),
  ('monday', 'Monday.com', 'logistics'),
  ('jira', 'Jira', 'logistics'),
  
  -- Design / Interface
  ('figma', 'Figma', 'design'),
  ('framer', 'Framer', 'design'),
  ('webflow', 'Webflow', 'design'),
  ('canva', 'Canva', 'design'),
  ('photoshop', 'Photoshop', 'design'),
  ('sketch', 'Sketch', 'design'),
  ('invision', 'InVision', 'design'),
  
  -- AI / Automation
  ('openai', 'OpenAI', 'ai'),
  ('zapier', 'Zapier', 'ai'),
  ('n8n', 'n8n', 'ai'),
  ('make', 'Make (Integromat)', 'ai'),
  ('anthropic', 'Anthropic', 'ai'),
  ('replit', 'Replit', 'ai'),
  ('midjourney', 'Midjourney', 'ai'),
  
  -- Analytics
  ('googleanalytics', 'Google Analytics', 'analytics'),
  ('mixpanel', 'Mixpanel', 'analytics'),
  ('hotjar', 'Hotjar', 'analytics'),
  ('amplitude', 'Amplitude', 'analytics'),
  ('segment', 'Segment', 'analytics'),
  ('posthog', 'PostHog', 'analytics');
