'use client'

import { createSupabaseBrowser } from "@/lib/supabaseClient";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Map, Trophy, Users, LogOut, ChevronRight, Activity, ShieldAlert, Star, Shield, MessageSquare, CheckCircle, TrendingUp, Loader2, Camera, Trash2, Edit3 } from "lucide-react";
import { toast } from "sonner";
import { deleteChallenge } from "../admin/moderation/actions";

export default function Dashboard() {
    const supabase = createSupabaseBrowser();
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [stats, setStats] = useState({
        challengesCreated: 0,
        challengesBeatenCount: 0,
        clansJoined: 0,
        impactCount: 0 // Gente que superó sus retos o se unió a sus clanes
    });
    const [myClans, setMyClans] = useState<any[]>([]);
    const [myChallenges, setMyChallenges] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfileData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                router.push("/login"); // Redirect if no user
                return;
            }
            setUser(user);

            // 1. Get Profile
            const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
            setProfile(profileData);
            if (profileData?.role === 'admin') setIsAdmin(true);

            // 2. Get My Clans
            const { data: clans, error: clansError } = await supabase.from('clan_members').select('clans(*)').eq('user_id', user.id);
            if (clansError) console.error("Error fetching clans:", clansError);
            setMyClans(clans?.map(c => c.clans) || []);

            // 3. Get My Challenges
            const { data: challenges, error: challengesError } = await supabase.from('challenges').select('*').eq('created_by', user.id);
            if (challengesError) console.error("Error fetching challenges:", challengesError);
            setMyChallenges(challenges || []);

            // 4. Calculate Insights
            let challengesCreatedCount = challenges?.length || 0;
            let impact = 0;

            if (challenges && challenges.length > 0) {
                const challengeIds = challenges.map(c => c.id);
                const { count: beatenCount, error: beatenCountError } = await supabase
                    .from('challenge_scores')
                    .select('*', { count: 'exact', head: true })
                    .in('challenge_id', challengeIds);

                if (beatenCountError) console.error("Error fetching beaten count:", beatenCountError);
                impact = beatenCount || 0;
            }

            setStats(prev => ({
                ...prev,
                challengesCreated: challengesCreatedCount,
                impactCount: impact,
                clansJoined: clans?.length || 0
            }));

            setLoading(false);
        };
        fetchProfileData();
    }, [supabase, router]);

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}/${Date.now()}.${fileExt}`;
            const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file, {
                contentType: file.type,
                cacheControl: '3600',
                upsert: true
            });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);

            const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);
            if (updateError) throw updateError;

            setProfile((prev: any) => ({ ...prev, avatar_url: publicUrl }));
            toast.success("Foto de perfil actualizada");
        } catch (err: any) {
            toast.error("Error al subir foto: " + err.message);
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteChallenge = async (challengeId: string) => {
        if (!confirm("¿Estás seguro de que quieres eliminar este reto? Esta acción es permanente.")) return;

        try {
            const { success } = await deleteChallenge(challengeId);
            if (success) {
                setMyChallenges(prev => prev.filter(c => c.id !== challengeId));
                toast.success("Reto eliminado correctamente");
            }
        } catch (err) {
            toast.error("No se pudo eliminar el reto");
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-[#050505]">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#050505] text-white pb-32">
            {/* Professional Header */}
            <header className="relative pt-16 pb-12 px-6 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-600/20 to-transparent opacity-50" />
                <div className="max-w-4xl mx-auto relative z-10 flex flex-col items-center text-center">
                    <div className="relative mb-6">
                        <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-gray-800 to-black border-2 border-white/10 flex items-center justify-center text-3xl font-black italic shadow-2xl overflow-hidden relative group">
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="Profile" />
                            ) : (
                                <span>{user?.email?.[0].toUpperCase()}</span>
                            )}

                            {uploading && (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 animate-spin text-white" />
                                </div>
                            )}

                            <label className="absolute inset-x-0 bottom-0 bg-black/60 py-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <Camera className="w-4 h-4 text-white mx-auto" />
                                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
                            </label>
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-blue-600 p-2 rounded-xl shadow-lg border-4 border-[#050505]">
                            <Star className="w-4 h-4 text-white fill-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none mb-1">
                        @{user?.email?.split('@')[0]}
                    </h1>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Atleta de Elite</p>

                    <div className="flex gap-4 mt-8">
                        <button onClick={handleLogout} className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5 transition-all active:scale-95">
                            <LogOut className="w-5 h-5 text-red-500" />
                        </button>
                        {isAdmin && (
                            <Link href="/admin/moderation" className="bg-red-600 hover:bg-red-500 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red-900/20 transition-all active:scale-95">
                                <ShieldAlert className="w-4 h-4" />
                                Admin Panel
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <StatCard icon={Trophy} value={stats.challengesCreated} label="Retos Creados" color="text-yellow-500" />
                    <StatCard icon={Users} value={stats.clansJoined} label="Clanes" color="text-blue-500" />
                    <StatCard icon={TrendingUp} value={stats.impactCount} label="Impactos" color="text-green-500" />
                    <StatCard icon={Activity} value="100%" label="Estado" color="text-purple-500" />
                </div>

                <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-sm font-black uppercase tracking-widest text-gray-400 italic">Actividad Reciente</h2>
                        <Link href="/challenges/create" className="text-[10px] font-black text-blue-500 uppercase tracking-widest hover:underline">Nuevo Reto +</Link>
                    </div>

                    <div className="grid gap-4">
                        {myChallenges.length > 0 ? myChallenges.map(c => (
                            <div key={c.id} className="relative group">
                                <Link href={`/challenges/${c.id}`} className="bg-white/5 p-6 rounded-[2.5rem] border border-white/5 flex items-center justify-between hover:bg-white/[0.08] transition-all w-full">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-black flex items-center justify-center border border-white/10 group-hover:border-blue-500 transition-colors">
                                            <Trophy className="w-6 h-6 text-gray-600 group-hover:text-blue-500" />
                                        </div>
                                        <div>
                                            <h3 className="font-black uppercase italic text-sm">{c.title}</h3>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Publicado en {c.box_name || 'Arena'}</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-white transition-colors" />
                                </Link>

                                <div className="absolute right-14 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault(); e.stopPropagation();
                                            router.push(`/challenges/create?edit=${c.id}`);
                                        }}
                                        className="p-2 bg-blue-600 text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                                    >
                                        <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault(); e.stopPropagation();
                                            handleDeleteChallenge(c.id);
                                        }}
                                        className="p-2 bg-red-600 text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div className="bg-white/5 p-12 rounded-[2.5rem] border border-dashed border-white/10 text-center">
                                <Trophy className="w-10 h-10 text-gray-800 mx-auto mb-4" />
                                <p className="text-xs font-bold text-gray-500 uppercase italic">Aún no has creado retos</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sub-menu / Navigation */}
                <div className="grid grid-cols-2 gap-4">
                    <NavTile href="/map" title="Mapa" icon={Map} color="bg-blue-600" />
                    <NavTile href="/clans" title="Clanes" icon={Users} color="bg-purple-600" />
                </div>
            </main>
        </div>
    );
}

function StatCard({ icon: Icon, value, label, color }: any) {
    return (
        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5 flex flex-col items-center text-center">
            <Icon className={`w-5 h-5 ${color} mb-3`} />
            <p className="text-2xl font-black italic">{value}</p>
            <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">{label}</p>
        </div>
    );
}

function NavTile({ href, title, icon: Icon, color }: any) {
    return (
        <Link href={href} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center gap-3 hover:bg-white/10 transition-all hover:scale-[1.02] active:scale-[0.98]">
            <div className={`${color} p-4 rounded-3xl shadow-2xl`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-black uppercase italic tracking-widest">{title}</span>
        </Link>
    );
}
