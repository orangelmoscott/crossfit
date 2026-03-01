import { redirect } from 'next/navigation'
import { createSupabaseServer } from '@/lib/supabaseServer'

export default async function Logout() {
    const supabase = await createSupabaseServer()
    await supabase.auth.signOut()
    redirect('/login')
}
