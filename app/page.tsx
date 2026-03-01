'use client'

import Navbar from '@/components/Navbar'
import ChallengeMap from '@/components/ChallengeMap'

export default function HomePage() {
    return (
        <>
            <Navbar />
            <main className="p-0">
                <ChallengeMap />
            </main>
        </>
    )
}
