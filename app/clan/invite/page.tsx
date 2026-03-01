'use client'

import { useState, Suspense } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import { useSearchParams } from 'next/navigation'

function InviteUserContent() {
    const supabase = getSupabaseBrowser()
    const searchParams = useSearchParams()
    const clanId = searchParams.get('clanId') || ''
    const [userId, setUserId] = useState('')

    const invite = async () => {
        if (!clanId) {
            alert('No se especificó un clan')
            return
        }

        const { error } = await supabase.from('clan_invites').insert({
            clan_id: clanId,
            invited_user: userId
        })

        if (error) alert(error.message)
        else alert('Invitación enviada')
    }

    return (
        <main>
            <h1>Invitar Usuario</h1>
            <p>Clan ID: {clanId || 'No especificado'}</p>
            <input placeholder="User ID" onChange={e => setUserId(e.target.value)} />
            <button onClick={invite}>Invitar</button>
        </main>
    )
}

export default function InviteUser() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <InviteUserContent />
        </Suspense>
    )
}
