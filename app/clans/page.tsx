'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import { Shield, Users, ChevronRight, Plus, Rocket } from "lucide-react";

export default function ClansPage() {
    const supabase = getSupabaseBrowser();
    const [clans, setClans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClans = async () => {
            const { data, error } = await supabase.from('clans').select('*');
            if (error) {
                console.warn("Error con 'clans', intentando 'clan':", error);
                const { data: data2 } = await supabase.from('clan').select('*');
                setClans(data2 || []);
            } else {
                setClans(data || []);
            }
            setLoading(false);
        };
        fetchClans();
    }, [supabase]);

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <header className="flex justify-between items-center mb-8 px-2">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">Clanes</h1>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-2">Comunidad Atleta</p>
                    </div>
                    <Link
                        href="/clan/new"
                        className="bg-black text-white p-4 rounded-2xl shadow-xl active:scale-95 transition-all hover:bg-gray-800"
                    >
                        <Plus className="w-6 h-6" />
                    </Link>
                </header>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <Rocket className="w-12 h-12 text-blue-500 animate-bounce" />
                        <p className="font-black text-gray-400 uppercase text-xs tracking-widest">Cargando clanes...</p>
                    </div>
                ) : clans.length === 0 ? (
                    <div className="bg-white p-12 rounded-[2.5rem] border border-dashed border-gray-200 text-center">
                        <p className="font-bold text-gray-400 italic">Aún no hay clanes creados.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {clans.map((c: any) => (
                            <Link
                                href={`/clans/${c.id}`}
                                key={c.id}
                                className="group bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all flex items-center gap-4"
                            >
                                <div className="relative">
                                    {c.avatar_url ? (
                                        <img src={c.avatar_url} className="w-16 h-16 rounded-2xl object-cover shadow-md" alt={c.name} />
                                    ) : (
                                        <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
                                            <Shield className="w-8 h-8" />
                                        </div>
                                    )}
                                    <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="font-black text-gray-900 uppercase italic group-hover:text-blue-600 transition-colors">
                                        {c.name}
                                    </h3>
                                    <p className="text-xs text-gray-500 line-clamp-1 pr-4">{c.description || "Sin descripción disponible"}</p>

                                    <div className="flex items-center gap-3 mt-2">
                                        <div className="flex items-center gap-1">
                                            <Users className="w-3 h-3 text-gray-400" />
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                                                {c.member_count || 0} Miembros
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500" />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
