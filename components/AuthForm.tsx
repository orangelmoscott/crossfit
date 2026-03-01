'use client'

import { useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
    const supabase = getSupabaseBrowser()
    const router = useRouter()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async () => {
        setError(null)

        const result =
            mode === 'login'
                ? await supabase.auth.signInWithPassword({ email, password })
                : await supabase.auth.signUp({ email, password })

        if (result.error) {
            setError(result.error.message)
        } else {
            router.push('/dashboard')
        }
    }

    return (
        <div style={{ maxWidth: 400 }}>
            <input
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
            />
            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
            />
            <button onClick={handleSubmit}>
                {mode === 'login' ? 'Login' : 'Crear cuenta'}
            </button>

            {error && <p style={{ color: 'red' }}>{error}</p>}
        </div>
    )
}
