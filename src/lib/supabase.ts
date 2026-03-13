import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://kcpesesnphraekqmfggf.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjcGVzZXNucGhyYWVrcW1mZ2dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MDQ0MjEsImV4cCI6MjA4ODM4MDQyMX0.rQNqNqbNb2RSQE3HU_dKSZnpFofAiidEddn7weWB48E';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
