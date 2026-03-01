'use client'

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Mail, Lock, Loader2, ArrowRight, UserPlus, ShieldPlus } from "lucide-react";

export default function SignupPage() {
    const supabase = getSupabaseBrowser();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            }
        });

        if (!error) {
            toast.success("¡Registro completado! Revisa tu email para confirmar.");
            router.push('/login');
        } else {
            toast.error(error.message);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-green-600/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex p-4 bg-white/5 rounded-3xl border border-white/10 mb-6 backdrop-blur-xl">
                        <ShieldPlus className="w-10 h-10 text-green-500" />
                    </div>
                    <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-2">
                        Únete al <span className="text-green-500">Box</span>
                    </h1>
                    <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.3em]">Comienza tu transformación hoy</p>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                    <div className="relative group">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-green-500 transition-colors" />
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 pl-14 pr-6 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all backdrop-blur-md"
                            type="email"
                            placeholder="Email de atleta"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="relative group">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-green-500 transition-colors" />
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 pl-14 pr-6 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all backdrop-blur-md"
                            type="password"
                            placeholder="Crea una contraseña segura"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-white text-black py-5 rounded-3xl font-black uppercase italic tracking-widest shadow-2xl shadow-gray-900 hover:bg-gray-200 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                            <>
                                Registrarse
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">
                        ¿Ya eres miembro? {' '}
                        <a href="/login" className="text-white hover:text-green-400 transition-colors border-b border-white/20">
                            Inicia sesión aquí
                        </a>
                    </p>
                </div>

                <div className="mt-8 pt-8 border-t border-white/5 flex flex-col items-center gap-4 text-center">
                    <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest px-10">
                        Al registrarte, declaras que estás físicamente apto para realizar entrenamientos de alta intensidad.
                    </p>
                </div>
            </div>

            <p className="absolute bottom-8 text-[8px] font-black text-gray-700 uppercase tracking-[0.5em] text-center w-full">
                Global Atlete Network © 2026
            </p>
        </div>
    );
}
