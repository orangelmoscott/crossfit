'use client'

import { Loader2, Trophy } from "lucide-react";

export default function Loading() {
    return (
        <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center z-[1000] overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />

            <div className="relative flex flex-col items-center space-y-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse" />
                    <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-2xl shadow-2xl relative">
                        <Trophy className="w-16 h-16 text-blue-500 animate-bounce" />
                    </div>
                </div>

                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-2">
                        CrossFit <span className="text-blue-500">Connect</span>
                    </h2>
                    <div className="flex items-center gap-3">
                        <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.3em]">Cargando la Arena...</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
