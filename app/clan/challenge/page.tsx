'use client'

import { Suspense } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import { useSearchParams } from 'next/navigation'

function ClanChallengeContent() {
    const supabase = getSupabaseBrowser()
    const searchParams = useSearchParams()
    const fromClan = searchParams.get('fromClan') || ''
    const toClan = searchParams.get('toClan') || ''

    const challenge = async () => {
        if (!fromClan || !toClan) {
            alert('Debes especificar ambos clanes')
            return
        }

        const { error } = await supabase.from('clan_challenges').insert({
            from_clan: fromClan,
            to_clan: toClan,
            difficulty: 4,
            weight: 80,
            time_limit: 600
        })

        if (error) alert(error.message)
        else alert('Reto enviado')
    }

    return (
        <main>
            <h1>Retar Clan</h1>
            <p>De: {fromClan || 'No especificado'}</p>
            <p>A: {toClan || 'No especificado'}</p>
            <button onClick={challenge}>Retar Clan</button>
        </main>
    )
}

export default function ClanChallenge() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <ClanChallengeContent />
        </Suspense>
    )
}
