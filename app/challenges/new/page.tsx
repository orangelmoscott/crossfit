'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function NewChallengeRedirect() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/challenges/create')
    }, [router])

    return (
        <div className="h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
        </div>
    )
}
