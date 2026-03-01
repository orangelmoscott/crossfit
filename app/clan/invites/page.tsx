'use client'

import { useEffect, useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'

export default function MyInvites() {
    const supabase = getSupabaseBrowser()
    const [invites, setInvites] = useState<any[]>([])

    useEffect(() => {
        supabase.from('clan_invites').select('*').then(res => setInvites(res.data || []))
    }, [])

    const accept = async (invite: any) => {
        await supabase.from('clan_members').insert({
            clan_id: invite.clan_id,
            user_id: invite.invited_user,
            role: 'member'
        })
        await supabase.from('clan_invites').update({ status: 'accepted' }).eq('id', invite.id)
    }

    return (
        <main>
            <h1>Invitaciones</h1>
            {invites.map(i => (
                <div key={i.id}>
                    <span>{i.clan_id}</span>
                    <button onClick={() => accept(i)}>Aceptar</button>
                </div>
            ))}
        </main>
    )
}
