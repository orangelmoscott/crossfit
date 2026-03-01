import { createClient } from "@supabase/supabase-js";

let client: any;

export function createSupabaseBrowser() {
    if (client) return client;
    client = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    return client;
}

// Alias para compatibilidad con código existente
export const getSupabaseBrowser = createSupabaseBrowser;

export function createSupabaseServer() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            auth: { persistSession: false }
        }
    );
}
