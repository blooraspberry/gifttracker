import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The check is written inline so that demo builds drop the Supabase URL and key
// from the browser bundle. In demo mode the lib/ functions never use this client.
export const supabase: SupabaseClient =
  process.env.NEXT_PUBLIC_DEMO_MODE === "false"
    ? createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
    : (null as unknown as SupabaseClient);
