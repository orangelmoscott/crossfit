'use client'

import { useState, useEffect, Suspense, useCallback } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { MapPin, Loader2, Video, Trophy, Weight, Clock, Star, Shield, ArrowLeft } from 'lucide-react'

function CreateChallengeContent() {
    const supabase = getSupabaseBrowser()
    const router = useRouter()
    const searchParams = useSearchParams()

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [latitude, setLatitude] = useState<number>(0)
    const [longitude, setLongitude] = useState<number>(0)
    const [difficulty, setDifficulty] = useState<number>(1)
    const [weight, setWeight] = useState<number>(0)
    const [timeLimit, setTimeLimit] = useState<number>(0)
    const [boxName, setBoxName] = useState('')
    const [clanId, setClanId] = useState('')
    const [clans, setClans] = useState<any[]>([])
    const [videoFile, setVideoFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [locating, setLocating] = useState(false)

    // Función para detectar ubicación actual
    const detectLocation = useCallback(() => {
        if (!('geolocation' in navigator)) {
            toast.error('Tu navegador no soporta geolocalización')
            return
        }

        setLocating(true)
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLatitude(position.coords.latitude)
                setLongitude(position.coords.longitude)
                setLocating(false)
                toast.success('Ubicación detectada correctamente')
            },
            (error) => {
                console.error(error)
                setLocating(false)
                toast.error('No pudimos detectar tu ubicación. Por favor, introdúcela manualmente.')
            },
            { enableHighAccuracy: true, timeout: 10000 }
        )
    }, [])

    // Obtener coordenadas de la URL si vienen del mapa, si no, intentar detectar
    useEffect(() => {
        const lat = searchParams.get('lat')
        const lng = searchParams.get('lng')

        if (lat && lng) {
            setLatitude(parseFloat(lat))
            setLongitude(parseFloat(lng))
        } else {
            // Si no hay coordenadas en la URL, intentamos detectar automáticamente
            detectLocation()
        }

        // Cargar clanes y auto-seleccionar el del usuario
        const setupData = async () => {
            const { data: { user } } = await supabase.auth.getUser()

            // Fetch all clans for the dropdown (fallback)
            const { data, error } = await supabase.from('clans').select('id, name')
            const clanList = data || []
            setClans(clanList)

            // Auto-select user's clan
            if (user) {
                const { data: memberOf } = await supabase
                    .from('clan_members')
                    .select('clan_id')
                    .eq('user_id', user.id)
                    .single()

                if (memberOf?.clan_id) {
                    setClanId(memberOf.clan_id)
                }
            }
        }
        setupData()
    }, [searchParams, detectLocation, supabase])

    const handleCreateChallenge = async () => {
        if (!title.trim()) return toast.error('El título es requerido')
        if (!latitude || !longitude) return toast.error('La ubicación es requerida')
        if (!videoFile) return toast.error('Debes subir un video para validar el reto')

        setLoading(true)
        try {
            // 1️⃣ Obtener usuario
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Debes estar autenticado')

            // 1.5 Ensured Profile Record
            // Some users might not have a profile record yet. We create one to avoid FK errors.
            await supabase.from('profiles').upsert({
                id: user.id,
                username: user.email?.split('@')[0] || 'atleta',
                avatar_url: null
            }, { onConflict: 'id' });

            // 2️⃣ Crear reto
            const { data: challenge, error: err1 } = await supabase.from('challenges').insert([{
                title,
                description,
                latitude,
                longitude,
                difficulty: String(difficulty),
                weight,
                time_limit: timeLimit,
                box_name: boxName,
                clan_id: clanId || null,
                user_id: user.id,
                created_by: user.id
            }]).select().single()

            if (err1) {
                console.error("Error al insertar reto:", err1)
                throw err1
            }

            // 3️⃣ Subir video al bucket - Usaremos 'challenge-media' para consistencia si es necesario
            const fileExt = videoFile.name.split('.').pop()
            const fileName = `${challenge.id}/${Date.now()}.${fileExt}`
            const { error: err2 } = await supabase.storage.from('challenge-videos').upload(fileName, videoFile)
            if (err2) throw err2

            // 4️⃣ Guardar referencia en challenge_media
            const { error: err3 } = await supabase.from('challenge_media').insert([{
                challenge_id: challenge.id,
                user_id: user.id,
                media_url: fileName,
                status: 'pending'
            }])
            if (err3) throw err3

            // 5️⃣ Actualizar el reto con la media oficial para que sea visible públicamente
            await supabase.from('challenges').update({ media_url: fileName }).eq('id', challenge.id);

            toast.success('¡Reto publicado! Aparecerá en el mapa de inmediato.')
            router.push('/map')
        } catch (err: any) {
            toast.error(err.message || 'Error al crear el reto')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-24 text-gray-900">
            <div className="p-6 max-w-xl mx-auto space-y-6">
                <header className="flex items-center gap-3 mb-8 px-2">
                    <button onClick={() => router.push('/map')} className="p-3 bg-white shadow-md rounded-2xl transition-all active:scale-95">
                        <ArrowLeft className="w-6 h-6 text-gray-900" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 uppercase italic tracking-tighter">Crear Reto</h1>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Añade un desafío al mapa</p>
                    </div>
                </header>

                {/* Sección de Información Principal */}
                <section className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 font-bold text-gray-800 ml-1">
                                <Trophy className="w-5 h-5 text-yellow-500" /> Título del desafío
                            </label>
                            <input
                                type="text"
                                placeholder="Ej: 100 Wall-Balls sin parar"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-3xl p-6 focus:ring-2 focus:ring-blue-500 transition-all font-bold text-lg"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 font-bold text-gray-800 ml-1">
                                <Star className="w-5 h-5 text-blue-500" /> Descripción y Estándares
                            </label>
                            <textarea
                                placeholder="Describe el WOD y qué se evaluará..."
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-3xl p-6 focus:ring-2 focus:ring-blue-500 transition-all min-h-[120px] font-bold text-sm"
                            />
                        </div>
                    </div>
                </section>

                {/* Sección de Dificultad */}
                <section className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-4">
                    <div className="space-y-4">
                        <label className="flex items-center gap-2 font-bold text-gray-800 ml-1">
                            <Star className="w-5 h-5 text-orange-500" /> Nivel de Dificultad
                        </label>
                        <div className="flex justify-between gap-2">
                            {[1, 2, 3, 4, 5].map((level) => (
                                <button
                                    key={level}
                                    onClick={() => setDifficulty(level)}
                                    className={`flex-1 py-4 rounded-2xl font-black transition-all ${difficulty === level
                                        ? "bg-black text-white scale-[1.02] shadow-xl"
                                        : "bg-gray-50 text-gray-400 hover:bg-gray-100 active:scale-95"
                                        }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Sección de Parámetros Técnicos */}
                <section className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 font-bold text-gray-800 ml-1 text-xs">
                            <Weight className="w-4 h-4 text-gray-400" /> Carga (kg)
                        </label>
                        <input
                            type="number"
                            value={weight || ''}
                            onChange={e => setWeight(Number(e.target.value))}
                            placeholder="0"
                            className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold text-center text-xl focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 font-bold text-gray-800 ml-1 text-xs">
                            <Clock className="w-4 h-4 text-gray-400" /> TimeCap (s)
                        </label>
                        <input
                            type="number"
                            value={timeLimit || ''}
                            onChange={e => setTimeLimit(Number(e.target.value))}
                            placeholder="0"
                            className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold text-center text-xl focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </section>

                {/* Sección de Box y Clan */}
                <section className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 font-bold text-gray-800 ml-1">
                            <Shield className="w-5 h-5 text-blue-500" /> Nombre del Box
                        </label>
                        <input
                            type="text"
                            placeholder="Ej: CrossFit Madrid"
                            value={boxName}
                            onChange={e => setBoxName(e.target.value)}
                            className="w-full bg-gray-50 border-none rounded-2xl p-5 focus:ring-2 focus:ring-blue-500 transition-all font-bold text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 font-bold text-gray-800 ml-1">
                            <Shield className="w-5 h-5 text-green-500" /> Clan Asociado
                        </label>
                        <div className="relative">
                            <select
                                value={clanId}
                                onChange={e => setClanId(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-2xl p-5 focus:ring-2 focus:ring-blue-500 transition-all font-black appearance-none text-sm pr-12 italic"
                            >
                                <option value="">Sin Clan (Independiente)</option>
                                {clans.map(clan => (
                                    <option key={clan.id} value={clan.id}>{clan.name}</option>
                                ))}
                            </select>
                            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                <Shield className="w-5 h-5" />
                            </div>
                        </div>
                        {clanId && (
                            <p className="text-[9px] font-black text-green-600 uppercase tracking-widest ml-4 mt-2 italic">✓ Reto oficial de clan detectado</p>
                        )}
                    </div>
                </section>

                {/* Sección de Ubicación */}
                <section className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-red-500" />
                            <h2 className="font-bold text-gray-800">Ubicación Actual</h2>
                        </div>
                        <button
                            onClick={detectLocation}
                            disabled={locating}
                            className="bg-gray-50 px-4 py-2 rounded-xl text-[10px] font-black text-blue-600 uppercase tracking-widest hover:bg-blue-50 active:scale-95 transition-all"
                        >
                            {locating ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                            {locating ? 'Localizando...' : 'Actualizar'}
                        </button>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-4 flex justify-between items-center border border-gray-100">
                        <div>
                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Coordenadas del reto</p>
                            <p className="text-[12px] font-mono font-black text-gray-700">
                                {latitude.toFixed(6)}, {longitude.toFixed(6)}
                            </p>
                        </div>
                        <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                            ✓ Ubicación OK
                        </div>
                    </div>
                </section>

                {/* Sección de Media/Video - CRÍTICA */}
                <section className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-gray-800">
                            <Video className="w-5 h-5 text-blue-500" /> Video de Referencia
                        </div>
                        <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">Requerido</span>
                    </div>

                    <div className="bg-blue-50/50 p-5 rounded-3xl border border-blue-100/50 flex items-start gap-4">
                        <div className="bg-white p-2 rounded-xl border border-blue-100">
                            <Star className="w-4 h-4 text-blue-500 fill-blue-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-2">Guía de Calidad</p>
                            <ul className="text-[9px] text-blue-700/80 space-y-1 font-bold">
                                <li>• Duración Máxima: <span className="text-blue-900 font-extrabold text-[10px]">60 segundos</span></li>
                                <li>• Formato: Vertical (9:16) o Horizontal</li>
                                <li>• Calidad: HD o 4K recomendado</li>
                            </ul>
                        </div>
                    </div>

                    <div className="relative group">
                        <input
                            type="file"
                            accept="video/*"
                            onChange={e => setVideoFile(e.target.files?.[0] || null)}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className={`p-10 rounded-[2rem] border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 ${videoFile
                            ? "bg-green-50/50 border-green-200"
                            : "bg-gray-50 border-gray-200 group-hover:border-blue-400 group-hover:bg-blue-50/20"
                            }`}>
                            <div className={`p-4 rounded-2xl ${videoFile ? 'bg-green-500 text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>
                                <Video className="w-8 h-8" />
                            </div>
                            <div className="text-center">
                                <p className={`font-black uppercase tracking-tighter text-lg ${videoFile ? 'text-green-700' : 'text-gray-900'}`}>
                                    {videoFile ? videoFile.name : 'Subir Video Tutorial'}
                                </p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                                    Click para seleccionar archivo
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="pt-6">
                    <button
                        onClick={handleCreateChallenge}
                        disabled={loading}
                        className="w-full bg-black text-white p-6 rounded-[2rem] font-black text-2xl uppercase italic tracking-tighter shadow-2xl hover:bg-gray-900 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 group"
                    >
                        {loading ? <Loader2 className="w-8 h-8 animate-spin" /> : <Trophy className="w-8 h-8 group-hover:rotate-12 transition-transform" />}
                        {loading ? 'Publicando...' : 'Publicar Reto'}
                    </button>
                    <p className="text-center text-[10px] text-gray-400 font-bold uppercase mt-4 tracking-tighter px-8">
                        Al publicar, confirmas que el reto cumple con los estándares técnicos y de seguridad.
                    </p>
                </div>
            </div>
        </div>
    )
}

function Navigation({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <polygon points="3 11 22 2 13 21 11 13 3 11" />
        </svg>
    )
}

function Plus({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    )
}

export default function CreateChallengePage() {
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>}>
            <CreateChallengeContent />
        </Suspense>
    )
}
