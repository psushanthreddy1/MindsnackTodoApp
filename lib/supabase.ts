import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vmwtfvizrigkpgznycsj.supabase.co';     // Copy from Supabase dashboard
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtd3Rmdml6cmlna3Bnem55Y3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1NzQ0ODgsImV4cCI6MjA3NzE1MDQ4OH0.TlHlqnHg_xaxoYAd3S_KcY3SQsJ9o5vS2VkOGCOHTGs';   // Copy from Supabase dashboard

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
