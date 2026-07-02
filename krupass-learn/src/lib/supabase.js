/**
 * Supabase Client
 *
 * Singleton Supabase client instance.
 * Reads credentials from environment variables:
 *   VITE_SUPABASE_URL     — Supabase project URL
 *   VITE_SUPABASE_ANON_KEY — Supabase anonymous API key
 *
 * Usage:
 *   import supabase from "./lib/supabase.js";
 *   const { data, error } = await supabase.from("table").select("*");
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  console.warn(
    "Supabase: VITE_SUPABASE_URL is not set. " +
    "Create a .env file in the project root with:\n" +
    "  VITE_SUPABASE_URL=https://your-project.supabase.co\n" +
    "  VITE_SUPABASE_ANON_KEY=your-anon-key"
  );
}

if (!supabaseAnonKey) {
  console.warn(
    "Supabase: VITE_SUPABASE_ANON_KEY is not set. " +
    "Create a .env file in the project root with:\n" +
    "  VITE_SUPABASE_URL=https://your-project.supabase.co\n" +
    "  VITE_SUPABASE_ANON_KEY=your-anon-key"
  );
}

const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key"
);

export const isDemoMode = !supabaseUrl || supabaseUrl === "https://placeholder.supabase.co";

export default supabase;
