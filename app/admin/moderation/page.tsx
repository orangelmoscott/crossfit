'use client'

import { useEffect, useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import VideoPlayer from '@/components/VideoPlayer'
import { approveMedia, rejectMedia, banUser, getAdminStats } from './actions'
import { Check, X, ShieldAlert, Loader2, Trophy, Eye, UserMinus, Users, TrendingUp, Shield } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function ModerationPage() {
    const supabase = getSupabaseBrowser()
    const router = useRouter()
    const [pendingMedia, setPendingMedia] = useState<any[]>([])
    const [stats, setStats] = useState({ totalUsers: 0, challengesThisWeek: 0, totalClans: 0 })
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState<string | null>(null)

    const fetchPending = async () => {
        setLoading(true)
        const [mediaRes, statsRes] = await Promise.all([
            supabase
                .from('challenge_media')
                .select('*, challenges(title, description)')
                .eq('status', 'pending')
                .order('created_at', { ascending: true }),
            getAdminStats()
        ])

        if (!mediaRes.error) setPendingMedia(mediaRes.data || [])
        if (statsRes) setStats(statsRes as any)
        setLoading(false)
    }

    useEffect(() => {
        fetchPending()
    }, [])

    const handleApprove = async (id: string, challengeId: string) => {
        setProcessingId(id)
        try {
            await approveMedia(id, challengeId)
            toast.success("Contenido aprobado correctamente")
            setPendingMedia(prev => prev.filter(m => m.id !== id))
        } catch (error) {
            toast.error("Error al aprobar")
        } finally {
            setProcessingId(null)
        }
    }

    const handleReject = async (id: string, challengeId: string) => {
        if (!confirm("¿Estás seguro de rechazar este contenido? Se ocultará de la aplicación inmediatamente.")) return
        setProcessingId(id)
        try {
            await rejectMedia(id, challengeId)
            toast.error("Contenido rechazado y ocultado")
            setPendingMedia(prev => prev.filter(m => m.id !== id))
        } catch (error) {
            toast.error("Error al procesar el rechazo")
        } finally {
            setProcessingId(null)
        }
    }

    const handleBan = async (userId: string) => {
        if (!confirm("¡ATENCIÓN! ¿Estás seguro de BANEAR a este usuario? Perderá acceso a la aplicación de forma permanente.")) return
        if (!confirm("Segunda confirmación: Esta acción es irreversible desde el panel.")) return

        setLoading(true)
        try {
            await banUser(userId)
            toast.error("Usuario baneado permanentemente")
            fetchPending() // Refrescar cola
        } catch (error) {
            toast.error("Error al banear usuario")
        } finally {
            setLoading(false)
        }
    }

    if (loading) return (
        <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-500 font-black uppercase tracking-widest text-xs">Cargando cola de moderación...</p>
        </div>
    )

    return (
        <div className="min-h-screen bg-[#050505] text-white">
            {/* Header */}
            <header className="bg-white/5 border-b border-white/10 p-6 sticky top-0 z-50 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl">
                            <ShieldAlert className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black uppercase italic tracking-tighter">Moderación</h1>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Panel de Control de Calidad</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/admin/users')}
                            className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-2xl border border-white/5 flex items-center gap-2 transition-all"
                        >
                            <Users className="w-4 h-4 text-blue-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Gestionar Usuarios</span>
                        </button>
                        <div className="bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                            <span className="text-sm font-black text-blue-500">{pendingMedia.length}</span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase ml-2 tracking-widest">Pendientes</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto p-6 space-y-8">
                {/* Stats Bar */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 flex flex-col items-center">
                        <Users className="w-6 h-6 text-blue-500 mb-2" />
                        <p className="text-2xl font-black italic">{stats.totalUsers}</p>
                        <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Usuarios Totales</p>
                    </div>
                    <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 flex flex-col items-center">
                        <Shield className="w-6 h-6 text-purple-500 mb-2" />
                        <p className="text-2xl font-black italic">{stats.totalClans}</p>
                        <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Clanes Activos</p>
                    </div>
                    <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 flex flex-col items-center">
                        <TrendingUp className="w-6 h-6 text-green-500 mb-2" />
                        <p className="text-2xl font-black italic">{stats.challengesThisWeek}</p>
                        <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Retos (Semana)</p>
                    </div>
                </div>

                {pendingMedia.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center space-y-4">
                        <div className="bg-green-500/10 p-6 rounded-full">
                            <Check className="w-12 h-12 text-green-500" />
                        </div>
                        <h2 className="text-xl font-black uppercase italic">¡Todo despejado!</h2>
                        <p className="text-gray-500 text-sm max-w-xs">No hay contenido pendiente de revisión en este momento.</p>
                    </div>
                ) : (
                    <div className="grid gap-8">
                        {pendingMedia.map((m) => (
                            <div key={m.id} className="bg-white/5 rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl transition-all hover:bg-white/[0.07]">
                                <div className="grid md:grid-cols-2 gap-6">
                                    {/* Video Section */}
                                    <div className="aspect-video bg-black relative">
                                        <VideoPlayer mediaPath={m.media_url} />
                                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                                            <Eye className="w-4 h-4 text-blue-400" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Vista Previa</span>
                                        </div>
                                    </div>

                                    {/* Info Section */}
                                    <div className="p-8 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-4">
                                                <Trophy className="w-5 h-5 text-blue-500" />
                                                <h3 className="text-xl font-black uppercase italic leading-tight">
                                                    {m.challenges?.title || "Reto Sin Título"}
                                                </h3>
                                            </div>
                                            <p className="text-gray-400 text-sm line-clamp-3 mb-6 leading-relaxed">
                                                {m.challenges?.description || "Sin descripción proporcionada."}
                                            </p>

                                            <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-2">
                                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Subido por:</p>
                                                <p className="text-xs font-bold text-gray-300 truncate">{m.user_id}</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 mt-8">
                                            <button
                                                onClick={() => handleApprove(m.id, m.challenge_id)}
                                                disabled={!!processingId}
                                                className="flex-1 bg-green-600 hover:bg-green-500 text-white py-4 rounded-2xl font-black uppercase italic tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-900/20 active:scale-95 disabled:opacity-50"
                                            >
                                                {processingId === m.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => handleReject(m.id, m.challenge_id)}
                                                disabled={!!processingId}
                                                className="flex-1 bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl font-black uppercase italic tracking-widest border border-white/10 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                                            >
                                                {processingId === m.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <X className="w-5 h-5" />}
                                                Rechazar
                                            </button>
                                            <button
                                                onClick={() => handleBan(m.user_id)}
                                                disabled={!!processingId}
                                                className="bg-red-600/10 hover:bg-red-600 hover:text-white text-red-500 px-6 rounded-2xl border border-red-500/20 transition-all flex items-center justify-center active:scale-95 disabled:opacity-50"
                                                title="Banear Usuario"
                                            >
                                                <UserMinus className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}
