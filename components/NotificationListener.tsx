'use client'

import { useEffect } from 'react'
import { createSupabaseBrowser } from '@/lib/supabaseClient'
import { toast } from 'sonner'

export default function NotificationListener() {
    const supabase = createSupabaseBrowser()

    useEffect(() => {
        // Suscripción realtime SOLO 1 VEZ
        const channel = supabase
            .channel('notifications-realtime')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications'
                },
                (payload) => {
                    const notif = payload.new as any

                    toast.success(notif.title, {
                        description: notif.body
                    })
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    return null
}
