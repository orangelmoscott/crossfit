'use client'

import { useEffect, useState, use } from "react";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import Image from "next/image";
import VideoPlayer from "@/components/VideoPlayer";
import { toast } from "sonner";
import { Trophy, Clock, Weight, MapPin, Shield, Star, Loader2, ArrowLeft, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChallengeDetail({ params: paramsPromise }: any) {
    const params: any = use(paramsPromise);
    const supabase = getSupabaseBrowser();
    const router = useRouter();
    const [challenge, setChallenge] = useState<any>(null);
    const [scores, setScores] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        const fetchDetail = async () => {
            const { data, error } = await supabase.from("challenges")
                .select("*, clans(name, avatar_url), challenge_media(media_url, status)")
                .eq("id", params.id)
                .single();

            if (error) {
                // Fallback singular
                const { data: data2 } = await supabase.from("challenge")
                    .select("*, clan(name), challenge_media(media_url, status)")
                    .eq("id", params.id)
                    .single();
                setChallenge(data2);
            } else {
                setChallenge(data);
            }

            const { data: scoreData } = await supabase.from("challenge_scores")
                .select("*, profiles(username, avatar_url)")
                .eq("challenge_id", params.id)
                .order('score', { ascending: false });

            setScores(scoreData || []);
            setLoading(false);
        };

        fetchDetail();
    }, [params.id, supabase]);


    const joinChallenge = async () => {
        setJoining(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setJoining(false);
                return alert("Inicia sesión para participar");
            }

            // Primero intentamos insertar en challenge_scores
            // He revertido a columnas seguras (score, time) ya que 'status' podría no existir
            const { error: insertError } = await supabase.from("challenge_scores").insert({
                challenge_id: challenge.id,
                user_id: user.id,
                score: 0,
                time: 0
            });

            if (insertError) {
                console.error("Error en joinChallenge:", insertError);
                // Si el error es de duplicado, avisamos discretamente
                if (insertError.code === '23505') {
                    alert("Ya estás participando en este reto.");
                } else {
                    alert("No pudimos registrarte en el reto. Revisa los permisos.");
                }
            } else {
                toast.success("¡Te has unido al reto! Dale caña.");
                // Refrescar el leaderboard
                const { data: scoreData } = await supabase.from("challenge_scores")
                    .select("*, profiles(username, avatar_url)")
                    .eq("challenge_id", params.id)
                    .order('score', { ascending: false });
                setScores(scoreData || []);
            }
        } catch (err) {
            console.error("Excepción en joinChallenge:", err);
            alert("Ocurrió un error inesperado al unirse.");
        } finally {
            setJoining(false);
        }
    };

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="font-black text-gray-400 uppercase text-xs tracking-widest">Cargando desafío...</p>
        </div>
    );

    if (!challenge) return (
        <div className="h-screen flex flex-col items-center justify-center p-6 text-center bg-gray-50">
            <Trophy className="w-16 h-16 text-gray-200 mb-4" />
            <h1 className="text-2xl font-black text-gray-900 uppercase italic">Reto no encontrado</h1>
            <button onClick={() => router.push('/challenges')} className="mt-4 text-blue-600 font-bold flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" /> Volver a retos
            </button>
        </div>
    );

    const officialMedia = challenge.challenge_media?.find((m: any) => m.status === 'approved') || challenge.challenge_media?.[0];
    const mediaUrl = officialMedia?.media_url || challenge.media_url;
    const isVideo = mediaUrl && (mediaUrl.includes('.mp4') || mediaUrl.includes('.mov') || !mediaUrl.includes('.'));

    return (
        <div className="min-h-screen bg-gray-50 pb-32">
            <div className="max-w-2xl mx-auto">
                {/* Media Header */}
                <div className="relative w-full aspect-video bg-black md:rounded-b-[3rem] overflow-hidden shadow-2xl">
                    {mediaUrl ? (
                        isVideo ? (
                            <VideoPlayer mediaPath={mediaUrl} />
                        ) : (
                            <img
                                src={mediaUrl.startsWith('http') ? mediaUrl : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/challenge-media/${mediaUrl}`}
                                alt={challenge.title}
                                className="w-full h-full object-cover"
                            />
                        )
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-700 bg-gray-900">
                            <Trophy className="w-20 h-20 opacity-20 mb-4" />
                            <p className="font-black uppercase tracking-widest text-xs opacity-40">Sin media de validación</p>
                        </div>
                    )}
                    <button
                        onClick={() => router.back()}
                        className="absolute top-6 left-6 p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 -mt-10 relative z-10 space-y-6">
                    {/* Main Info Card */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h1 className="text-3xl font-black text-gray-900 uppercase italic leading-tight mb-2">
                                    {challenge.title}
                                </h1>
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[8px] text-white font-bold italic">
                                        {challenge.clans?.name?.[0] || 'C'}
                                    </div>
                                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest leading-none">
                                        {challenge.clans?.name || "Global Challenge"}
                                    </span>
                                </div>
                            </div>
                            <div className="bg-orange-50 px-4 py-2 rounded-2xl flex flex-col items-center border border-orange-100">
                                <span className="text-[8px] font-black text-orange-400 uppercase tracking-tighter">Nivel</span>
                                <span className="text-xl font-black text-orange-600 italic">RX</span>
                            </div>
                        </div>

                        <p className="text-gray-600 text-sm leading-relaxed italic mb-8 border-l-4 border-blue-500 pl-4 py-1">
                            {challenge.description || "Sin descripción proporcionada para esteWOD."}
                        </p>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="bg-gray-50 p-4 rounded-3xl text-center">
                                <Weight className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Peso</p>
                                <p className="text-sm font-black text-gray-900">{challenge.weight}kg</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-3xl text-center">
                                <Clock className="w-5 h-5 text-purple-500 mx-auto mb-1" />
                                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Limite</p>
                                <p className="text-sm font-black text-gray-900">{challenge.time_limit}s</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-3xl text-center">
                                <Star className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Dificultad</p>
                                <p className="text-sm font-black text-gray-900">{challenge.difficulty}</p>
                            </div>
                        </div>
                    </div>

                    {/* Box Location */}
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="bg-red-50 p-3 rounded-2xl text-red-500">
                                <MapPin className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ubicación del Box</p>
                                <p className="font-bold text-gray-900 leading-tight">{challenge.box_name || "Cualquier Box"}</p>
                            </div>
                        </div>
                        <button className="text-blue-600 p-2 hover:bg-blue-50 rounded-xl transition-colors">
                            <ArrowLeft className="w-5 h-5 rotate-180" />
                        </button>
                    </div>

                    {/* Leaderboard */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-black text-gray-900 uppercase italic ml-2">Leaderboard</h2>
                        {scores.length === 0 ? (
                            <div className="bg-white p-12 rounded-[2rem] border border-dashed border-gray-200 text-center">
                                <p className="text-sm font-bold text-gray-400 italic">Sé el primero en completar este reto.</p>
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {scores.map((s, index) => (
                                    <div key={s.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black italic ${index === 0 ? "bg-yellow-400 text-yellow-900" :
                                            index === 1 ? "bg-gray-200 text-gray-600" :
                                                index === 2 ? "bg-orange-200 text-orange-700" : "bg-gray-50 text-gray-400"
                                            }`}>
                                            #{index + 1}
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm">
                                            {s.profiles?.avatar_url && <img src={s.profiles.avatar_url} className="w-full h-full object-cover" />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-900 leading-none">{s.profiles?.username || "Usuario"}</p>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">
                                                {s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Hoy'}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-black text-blue-600 leading-none">{s.score || 0}</p>
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mt-0.5">Puntos</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-gray-50 via-gray-50 to-transparent z-40">
                <button
                    onClick={joinChallenge}
                    disabled={joining}
                    className="w-full max-w-2xl mx-auto bg-black text-white p-6 rounded-[2rem] font-black text-xl uppercase italic tracking-tighter shadow-2xl hover:bg-gray-900 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                    {joining ? <Loader2 className="w-8 h-8 animate-spin" /> : <Rocket className="w-8 h-8" />}
                    {joining ? 'Procesando...' : 'Aceptar Desafío'}
                </button>
            </div>
        </div>
    );
}
