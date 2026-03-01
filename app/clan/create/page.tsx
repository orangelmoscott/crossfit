'use client'

import { useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function CreateClanPage() {
    const supabase = getSupabaseBrowser()
    const router = useRouter()
    const [name, setName] = useState('')
    const [errorMsg, setErrorMsg] = useState('')

    const handleCreateClan = async () => {
        const { error } = await supabase.from('clans').insert([{ name }])
        if (error) return setErrorMsg(error.message)
        router.push('/')
    }

    return (
        <div className="p-6 max-w-md mx-auto">
            <h1 className="text-2xl font-bold mb-4">Crear Clan</h1>
            {errorMsg && <p className="text-red-500">{errorMsg}</p>}
            <input type="text" placeholder="Nombre del clan" value={name} onChange={e => setName(e.target.value)}
                className="border p-2 rounded w-full mb-4" />
            <button onClick={handleCreateClan} className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Crear</button>
        </div>
    )
}
