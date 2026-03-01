'use client'

import { useEffect, useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'

export default function VideoPlayer({ mediaPath }: { mediaPath: string }) {
    const supabase = getSupabaseBrowser()
    const [signedUrl, setSignedUrl] = useState('')
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!mediaPath) return

        if (mediaPath.startsWith('http')) {
            setSignedUrl(mediaPath)
            return
        }

        const fetchUrl = async () => {
            console.log("🎥 Intentando cargar video:", mediaPath)
            try {
                // 1. Intentar signed URL en challenge-videos (privado)
                const { data, error: err } = await supabase.storage.from('challenge-videos').createSignedUrl(mediaPath, 3600)

                if (data?.signedUrl) {
                    console.log("✅ Video obtenido de challenge-videos")
                    setSignedUrl(data.signedUrl)
                    return
                }

                // 2. Intentar Public URL en challenge-media (público)
                // Usamos getPublicUrl porque es más directo para un bucket público
                const { data: publicData } = supabase.storage.from('challenge-media').getPublicUrl(mediaPath)

                // Verificamos si el archivo existe (opcional, pero ayuda)
                if (publicData?.publicUrl) {
                    console.log("✅ Video obtenido de challenge-media (Public)")
                    setSignedUrl(publicData.publicUrl)
                    return
                }

                setError('No se encontró el video')
            } catch (e) {
                console.error("❌ Error fatal en VideoPlayer:", e)
                setError('Error de carga')
            }
        }
        fetchUrl()
    }, [mediaPath, supabase])

    if (error) return (
        <div className="w-full aspect-video bg-gray-900 flex flex-col items-center justify-center rounded-2xl border border-white/5">
            <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">{error}</p>
        </div>
    );

    if (!signedUrl) return (
        <div className="w-full aspect-video bg-black/20 flex flex-col items-center justify-center rounded-2xl animate-pulse">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Estableciendo conexión...</p>
        </div>
    );

    return (
        <div className="relative w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/10 group">
            <video
                controls
                autoPlay
                muted
                loop
                playsInline
                src={signedUrl}
                className="w-full h-full object-cover"
                preload="auto"
                controlsList="nodownload"
            />
            <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-2xl" />
        </div>
    );
}

import { Loader2 } from 'lucide-react'
