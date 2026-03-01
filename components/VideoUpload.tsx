'use client'

import { useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'

const MAX_SIZE_MB = 50

export default function VideoUpload({
    challengeId
}: {
    challengeId: string
}) {
    const supabase = getSupabaseBrowser()
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)

    const validateVideo = (file: File) => {
        if (!file.type.includes('video')) throw new Error('Archivo inválido')
        if (file.size / 1024 / 1024 > MAX_SIZE_MB) throw new Error('Video demasiado grande')
        return true
    }

    const upload = async () => {
        if (!file) return

        try {
            validateVideo(file)
            setLoading(true)

            // 1️⃣ Obtener usuario
            const { data: userData, error: userError } = await supabase.auth.getUser()
            if (userError || !userData.user) throw new Error('Usuario no autenticado')

            const userId = userData.user.id
            const path = `${userId}/${Date.now()}.mp4`

            // 2️⃣ Subir video al bucket privado
            const { error: uploadError } = await supabase.storage
                .from('challenge-videos')
                .upload(path, file, { contentType: 'video/mp4' })
            if (uploadError) throw uploadError

            // 3️⃣ Registrar video en la tabla
            const { error: dbError } = await supabase
                .from('challenge_media')
                .insert({
                    challenge_id: challengeId,
                    user_id: userId,
                    media_url: path,
                    status: 'pending'
                })
            if (dbError) throw dbError

            alert('Video subido correctamente y en revisión')
            setFile(null)
        } catch (e: any) {
            alert(e.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <input
                type="file"
                accept="video/mp4"
                onChange={e => setFile(e.target.files?.[0] || null)}
            />
            <button onClick={upload} disabled={loading}>
                {loading ? 'Subiendo...' : 'Subir video'}
            </button>
        </div>
    )
}
