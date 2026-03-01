'use client'

import { useEffect, useState, use } from "react";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import { Shield, Users, ArrowLeft, Loader2, Trophy, Star, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";

export default function ClanDetail({ params: paramsPromise }: any) {
    const params: any = use(paramsPromise);
    const supabase = getSupabaseBrowser();
    const router = useRouter();
    const [clan, setClan] = useState<any>(null);
    const [members, setMembers] = useState<any[]>([]);
    const [challenges, setChallenges] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        const fetchClanData = async () => {
            // Fetch clan details
            let { data, error } = await supabase.from('clans').select('*').eq('id', params.id).single();
            if (error) {
                const { data: data2 } = await supabase.from('clan').select('*').eq('id', params.id).single();
                data = data2;
            }
            setClan(data);

            if (data) {
                // Fetch members using the junction table
                const { data: cmData } = await supabase.from('clan_members')
                    .select('profiles(*)')
                    .eq('clan_id', params.id);
                setMembers(cmData?.map(m => m.profiles).filter(Boolean) || []);

                // Fetch challenges for this clan
                const { data: challengeData } = await supabase.from('challenges').select('*').eq('clan_id', params.id);
                setChallenges(challengeData || []);
            }

            setLoading(false);
        };
        fetchClanData();
    }, [params.id, supabase]);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="font-black text-gray-400 uppercase text-xs tracking-widest">Cargando Clan...</p>
        </div>
    );

    if (!clan) return (
        <div className="h-screen flex flex-col items-center justify-center p-6 text-center bg-gray-50">
            <Shield className="w-16 h-16 text-gray-200 mb-4" />
            <h1 className="text-2xl font-black text-gray-900 uppercase italic">Clan no encontrado</h1>
            <button onClick={() => router.push('/clans')} className="mt-4 text-blue-600 font-bold flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" /> Volver a clanes
            </button>
        </div>
    );


    const joinClan = async () => {
        setJoining(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setJoining(false);
                return alert("Inicia sesión para unirte a un clan");
            }

            // 1. Asegurar que existe el perfil record
            await supabase.from('profiles').upsert({
                id: user.id,
                username: user.email?.split('@')[0] || 'atleta',
            }, { onConflict: 'id' });

            // 2. Unirse al clan (insertar en clan_members)
            const { error } = await supabase.from('clan_members').insert({
                clan_id: clan.id,
                user_id: user.id,
                role: 'member'
            });

            if (error) {
                console.error("Error al unirse al clan:", error);
                if (error.code === '23505') {
                    alert("Ya eres miembro de este clan.");
                } else {
                    alert("Hubo un problema al unirte. Es posible que el clan sea privado.");
                }
            } else {
                toast.success("¡Bienvenido al clan! Unidos somos más fuertes.");
                // Refrescar lista de miembros
                const { data: cmData } = await supabase.from('clan_members')
                    .select('profiles(*)')
                    .eq('clan_id', params.id);
                setMembers(cmData?.map(m => m.profiles).filter(Boolean) || []);
            }
        } catch (err) {
            console.error("Excepción en joinClan:", err);
            alert("Ocurrió un error inesperado.");
        } finally {
            setJoining(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent pb-32">
            {/* Header / Cover Area */}
            <div className="h-48 bg-gradient-to-br from-blue-600 to-indigo-900 relative">
                <button
                    onClick={() => router.back()}
                    className="absolute top-6 left-6 p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all z-10"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>
            </div>

            <div className="p-6 max-w-2xl mx-auto -mt-20 relative z-10">
                <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100 mb-6">
                    <div className="p-8 text-center border-b border-gray-50">
                        <div className="relative inline-block mb-4">
                            {clan.avatar_url ? (
                                <img src={clan.avatar_url} className="w-32 h-32 rounded-[2rem] object-cover shadow-2xl border-4 border-white" alt={clan.name} />
                            ) : (
                                <div className="w-32 h-32 rounded-[2rem] bg-blue-100 flex items-center justify-center text-blue-600 shadow-xl border-4 border-white">
                                    <Shield className="w-16 h-16" />
                                </div>
                            )}
                            <div className="absolute -bottom-2 -right-2 bg-green-500 w-8 h-8 rounded-full border-4 border-white" />
                        </div>

                        <h1 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter mb-2">
                            {clan.name}
                        </h1>
                        <p className="text-blue-600 font-bold uppercase text-[10px] tracking-[0.2em] mb-4">Escuadrón Oficial</p>

                        <p className="text-gray-500 text-sm italic max-w-md mx-auto leading-relaxed">
                            {clan.description || "Este clan aún no ha definido su lema de batalla. ¡Pero están listos para la acción!"}
                        </p>
                    </div>

                    <div className="grid grid-cols-3 divide-x divide-gray-50 py-6 bg-gray-50/50">
                        <div className="text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Miembros</p>
                            <p className="text-xl font-black text-gray-900 italic">{members.length || 0}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Retos</p>
                            <p className="text-xl font-black text-gray-900 italic">{challenges.length || 0}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Rango</p>
                            <p className="text-xl font-black text-gray-900 italic">PRO</p>
                        </div>
                    </div>
                </div>

                {/* Clan Retos */}
                <div className="space-y-4 mb-8">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-xl font-black text-gray-900 uppercase italic">Retos del Clan</h2>
                        <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Ver todos</button>
                    </div>

                    {challenges.length === 0 ? (
                        <div className="bg-white p-10 rounded-[2rem] border border-dashed border-gray-200 text-center">
                            <Trophy className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-xs font-bold text-gray-400 italic">Aún no hay retos creados por este clan.</p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {challenges.map(ch => (
                                <button
                                    key={ch.id}
                                    onClick={() => router.push(`/challenges/${ch.id}`)}
                                    className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:scale-[1.02] transition-all text-left"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                                            <Trophy className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 leading-tight">{ch.title}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Star className="w-3 h-3 text-orange-400" />
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">Dificultad {ch.difficulty}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <Shield className="w-4 h-4 text-gray-300 rotate-90" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Team Members */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-xl font-black text-gray-900 uppercase italic">Escuadrón</h2>
                        <span className="bg-gray-100 px-3 py-1 rounded-full text-[10px] font-black text-gray-500">{members.length}</span>
                    </div>

                    {members.length === 0 ? (
                        <div className="bg-white p-10 rounded-[2rem] border border-dashed border-gray-200 text-center">
                            <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-xs font-bold text-gray-400 italic">No hay miembros visibles en este escuadrón.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            {members.map(m => (
                                <div key={m?.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shadow-inner">
                                        {m?.avatar_url && <img src={m.avatar_url} className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-gray-900 text-sm truncate">{m?.username || "Atleta"}</p>
                                        <p className="text-[8px] font-black text-blue-500 uppercase tracking-tighter">Miembro Activo</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Action */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-gray-50 via-gray-50 to-transparent z-40">
                <button
                    onClick={joinClan}
                    disabled={joining}
                    className="w-full max-w-2xl mx-auto bg-black text-white p-6 rounded-[2rem] font-black text-xl uppercase italic tracking-tighter shadow-2xl hover:bg-gray-900 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                    {joining ? <Loader2 className="w-8 h-8 animate-spin" /> : <Plus className="w-8 h-8" />}
                    {joining ? 'Procesando...' : 'Unirse al Clan'}
                </button>
            </div>
        </div>
    );
}

function Plus({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    )
}
