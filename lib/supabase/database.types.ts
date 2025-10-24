// Database types matching our schema
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          status: 'Idea' | 'Building' | 'Launched' | 'Paused'
          color: string | null
          emoji: string | null
          mission_statement: string | null
          website_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          status: 'Idea' | 'Building' | 'Launched' | 'Paused'
          color?: string | null
          emoji?: string | null
          mission_statement?: string | null
          website_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          status?: 'Idea' | 'Building' | 'Launched' | 'Paused'
          color?: string | null
          emoji?: string | null
          mission_statement?: string | null
          website_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      timeline_items: {
        Row: {
          id: string
          project_id: string
          date: string
          text: string
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          date: string
          text: string
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          date?: string
          text?: string
          created_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          project_id: string
          title: string
          done: boolean
          due: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          done?: boolean
          due?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          done?: boolean
          due?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      notes: {
        Row: {
          id: string
          project_id: string
          text: string
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          text: string
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          text?: string
          created_at?: string
        }
      }
      priority_items: {
        Row: {
          id: string
          project_id: string
          text: string
          type: 'priority' | 'todo'
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          text: string
          type: 'priority' | 'todo'
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          text?: string
          type?: 'priority' | 'todo'
          order_index?: number
          created_at?: string
        }
      }
      business_wishlist_items: {
        Row: {
          id: string
          project_id: string
          title: string
          url: string | null
          price: number
          currency: string
          priority: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          url?: string | null
          price?: number
          currency?: string
          priority?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          url?: string | null
          price?: number
          currency?: string
          priority?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      completed_priorities: {
        Row: {
          id: string
          project_id: string
          text: string
          original_order: number
          completed_at: string
        }
        Insert: {
          id?: string
          project_id: string
          text: string
          original_order?: number
          completed_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          text?: string
          original_order?: number
          completed_at?: string
        }
      }
      layers: {
        Row: {
          id: string
          project_id: string
          name: string
          color: string
          emoji: string | null
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          color: string
          emoji?: string | null
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          color?: string
          emoji?: string | null
          order_index?: number
          created_at?: string
        }
      }
      recurring_costs: {
        Row: {
          id: string
          project_id: string
          name: string
          vendor: string | null
          amount: number
          currency: string
          billing_interval: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
          billing_day: number | null
          start_date: string | null
          end_date: string | null
          auto_renew: boolean
          notes: string | null
          amount_monthly: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          vendor?: string | null
          amount: number
          currency?: string
          billing_interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
          billing_day?: number | null
          start_date?: string | null
          end_date?: string | null
          auto_renew?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          vendor?: string | null
          amount?: number
          currency?: string
          billing_interval?: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
          billing_day?: number | null
          start_date?: string | null
          end_date?: string | null
          auto_renew?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      // tools table removed - using hardcoded toolLibrary instead
      layer_tools: {
        Row: {
          id: string
          layer_id: string
          tool_id: string
          connected: boolean
          created_at: string
        }
        Insert: {
          id?: string
          layer_id: string
          tool_id: string
          connected?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          layer_id?: string
          tool_id?: string
          connected?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
