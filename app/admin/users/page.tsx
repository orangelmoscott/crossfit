'use client'

import { useEffect, useState } from 'react'
import { getAllProfiles, toggleVip, banUser } from '../moderation/actions'
import { Users, Star, ShieldAlert, Loader2, ArrowLeft, Search, ShieldCheck } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function UsersAdmin() {
    const router = useRouter()
    const [profiles, setProfiles] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const data = await getAllProfiles()
            setProfiles(data || [])
        } catch (error) {
            toast.error("Error al cargar usuarios")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const handleToggleVip = async (userId: string, current: boolean) => {
        try {
            await toggleVip(userId, current)
            toast.success(current ? "VIP removido" : "¡Usuario ahora es VIP!")
            setProfiles(prev => prev.map(p => p.id === userId ? { ...p, is_premium: !current } : p))
        } catch (error) {
            toast.error("Error al actualizar estado VIP")
        }
    }

    const handleBan = async (userId: string) => {
        if (!confirm("¿Seguro que quieres BANEAR a este usuario?")) return
        try {
            await banUser(userId)
            toast.error("Usuario baneado")
            fetchUsers()
        } catch (error) {
            toast.error("Error al banear")
        }
    }

    const filtered = profiles.filter(p =>
        p.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        </div>
    )

    return (
        <div className="min-h-screen bg-[#050505] text-white pb-20">
            <header className="bg-white/5 border-b border-white/10 p-6 sticky top-0 z-50 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-xl transition-all">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-black uppercase italic tracking-tighter">Atletas</h1>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Gestión de Usuarios Global</p>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto p-6 space-y-6">
                {/* Stats Summary */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 flex flex-col items-center">
                        <Users className="w-5 h-5 text-blue-500 mb-2" />
                        <p className="text-2xl font-black italic">{profiles.length}</p>
                        <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Atletas Totales</p>
                    </div>
                    <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 flex flex-col items-center">
                        <ShieldAlert className="w-5 h-5 text-red-500 mb-2" />
                        <p className="text-2xl font-black italic">{profiles.filter(p => p.is_banned).length}</p>
                        <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Baneados</p>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Buscar atleta por nombre o ID..."
                        className="w-full bg-white/5 border border-white/10 rounded-[2rem] py-5 pl-14 pr-6 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-sm"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="grid gap-4">
                    {filtered.map(profile => (
                        <div key={profile.id} className={`bg-white/5 p-6 rounded-[2.5rem] border flex items-center justify-between group transition-all ${profile.is_banned ? 'border-red-500/20 opacity-60' : 'border-white/10 hover:bg-white/[0.08]'}`}>
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black italic shadow-xl ${profile.is_banned ? 'bg-red-950' : 'bg-gradient-to-br from-gray-700 to-gray-900'}`}>
                                        {profile.username?.[0]?.toUpperCase() || 'A'}
                                    </div>
                                    {profile.is_premium && !profile.is_banned && (
                                        <div className="absolute -top-2 -right-2 bg-yellow-500 p-1.5 rounded-lg shadow-lg">
                                            <Star className="w-3 h-3 text-black fill-black" />
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className={`font-black text-lg uppercase italic ${profile.is_banned ? 'text-red-500 line-through' : ''}`}>
                                            {profile.username || 'Sin nombre'}
                                        </h3>
                                        {profile.role === 'admin' ? (
                                            <span className="bg-blue-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full">Admin</span>
                                        ) : profile.is_banned ? (
                                            <span className="bg-red-500/20 text-red-500 text-[8px] font-black uppercase px-2 py-0.5 rounded-full border border-red-500/20">Bloqueado</span>
                                        ) : null}
                                    </div>
                                    <p className="text-[10px] font-bold text-gray-500 font-mono tracking-tighter opacity-50">{profile.id}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {!profile.is_banned && (
                                    <button
                                        onClick={() => handleToggleVip(profile.id, profile.is_premium)}
                                        className={`p-4 rounded-2xl transition-all active:scale-95 ${profile.is_premium ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 'bg-white/5 text-gray-400 border border-white/5 hover:text-white'}`}
                                        title={profile.is_premium ? "Remover VIP" : "Hacer VIP"}
                                    >
                                        <Star className={`w-5 h-5 ${profile.is_premium ? 'fill-yellow-500' : ''}`} />
                                    </button>
                                )}
                                {profile.role !== 'admin' && !profile.is_banned && (
                                    <button
                                        onClick={() => handleBan(profile.id)}
                                        className="p-4 bg-red-500/10 text-red-500 rounded-2xl border border-red-500/20 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white active:scale-95"
                                        title="Banear Atleta"
                                    >
                                        <ShieldAlert className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    )
}
