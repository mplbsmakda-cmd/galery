
import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';

const supabaseUrl = 'https://gkrlohhlouknxaaqslin.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdrcmxvaGhsb3VrbnhhYXFzbGluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5NjUzNzQsImV4cCI6MjA3NzU0MTM3NH0.s5iSnb6njEQDXec9Xx2lc-Zh5_PC5mqjIySmKvBaZr4';

if (!supabaseUrl || !supabaseAnonKey) {
  // This check is kept for robustness, although values are now hardcoded.
  throw new Error('Supabase URL and Anon Key must be provided.');
}

// NOTE FOR PRODUCTION: 
// The 'anon' key is being used for both read and write operations in the admin panel.
// This is suitable for this demo, but for a real-world application, all write operations 
// (insert, update, delete) should be moved to secure API routes (e.g., in a Next.js backend) 
// that use the 'service_role' key. This prevents unauthorized users from modifying your database,
// even if they have the anon key.

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
