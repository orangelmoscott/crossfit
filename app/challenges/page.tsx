'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import { Trophy, Clock, Weight, ChevronRight, Plus, Rocket, Star } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChallengesPage() {
    const supabase = getSupabaseBrowser();
    const router = useRouter();
    const [challenges, setChallenges] = useState<any[]>([]);
    const [filter, setFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChallenges = async () => {
            const { data, error } = await supabase
                .from("challenges")
                .select("*, clans(name, avatar_url)")

            if (error) {
                console.warn("Error con 'challenges', intentando 'challenge':", error);
                const { data: data2 } = await supabase.from("challenge").select("*, clan(name)");
                setChallenges(data2 || []);
            } else {
                setChallenges(data || []);
            }
            setLoading(false);
        };
        fetchChallenges();
    }, [supabase]);

    const filtered = filter === "ALL"
        ? challenges
        : challenges.filter((c: any) => c.difficulty === filter);

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <header className="flex justify-between items-center mb-8 px-2">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">Retos</h1>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-2">Arena Global</p>
                    </div>
                    <Link
                        href="/challenges/create"
                        className="bg-black text-white p-4 rounded-2xl shadow-xl active:scale-95 transition-all hover:bg-gray-800"
                    >
                        <Plus className="w-6 h-6" />
                    </Link>
                </header>

                <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                    {["ALL", "RX", "Scaled", "Beginner", "1", "2", "3", "4", "5"].map(v => (
                        <button
                            key={v}
                            onClick={() => setFilter(v)}
                            className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest whitespace-nowrap transition-all ${filter === v
                                ? "bg-black text-white shadow-lg"
                                : "bg-white text-gray-400 hover:text-gray-600 border border-gray-100"
                                }`}
                        >
                            {v === "ALL" ? "Todos" : v}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <Rocket className="w-12 h-12 text-blue-500 animate-bounce" />
                        <p className="font-black text-gray-400 uppercase text-xs tracking-widest">Cargando retos...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white p-12 rounded-[2.5rem] border border-dashed border-gray-200 text-center">
                        <p className="font-bold text-gray-400 italic">No hay retos disponibles con este filtro.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filtered.map((c: any) => (
                            <Link
                                href={`/challenges/${c.id}`}
                                key={c.id}
                                className="group bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-bl-full -mr-8 -mt-8 group-hover:bg-blue-100 transition-colors" />

                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-black text-gray-900 uppercase italic leading-tight group-hover:text-blue-600 transition-colors">
                                                {c.title}
                                            </h3>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                {c.box_name || "Box no especificado"}
                                            </p>
                                        </div>
                                        <div className="bg-gray-50 px-3 py-1 rounded-full flex items-center gap-1 border border-gray-100">
                                            <Star className="w-3 h-3 text-orange-500 fill-orange-500" />
                                            <span className="text-[10px] font-black text-gray-700">{c.difficulty}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 text-gray-500">
                                        <div className="flex items-center gap-1.5">
                                            <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                                                <Weight className="w-4 h-4" />
                                            </div>
                                            <span className="text-xs font-bold font-mono">{c.weight}kg</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <div className="p-2 bg-purple-50 rounded-xl text-purple-600">
                                                <Clock className="w-4 h-4" />
                                            </div>
                                            <span className="text-xs font-bold font-mono">{c.time_limit}s</span>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-between items-center bg-gray-50/50 -mx-6 -mb-6 p-4 border-t border-gray-50">
                                        <div className="flex items-center gap-2">
                                            {c.clans?.avatar_url ? (
                                                <img src={c.clans.avatar_url} className="w-6 h-6 rounded-full object-cover border border-white/10" alt={c.clans.name} />
                                            ) : (
                                                <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center text-[10px] text-white font-bold uppercase italic">
                                                    {c.clans?.name?.[0] || 'C'}
                                                </div>
                                            )}
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                                {c.clans?.name || "Sin Clan"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 text-blue-600 font-black text-[10px] uppercase tracking-widest">
                                            Detalles <ChevronRight className="w-3 h-3" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
