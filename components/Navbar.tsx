'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createSupabaseBrowser } from '@/lib/supabaseClient'
import { Menu, X, Trophy, Shield, Map as MapIcon, LogOut, LogIn, UserPlus } from 'lucide-react'

export default function Navbar() {
    const supabase = createSupabaseBrowser()
    const [user, setUser] = useState<any>(null)
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        supabase.auth.getUser().then(res => setUser(res.data.user))

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null)
        })

        return () => subscription.unsubscribe()
    }, [supabase])

    const logout = async () => {
        await supabase.auth.signOut()
        setUser(null)
        setIsOpen(false)
    }

    const navLinks = [
        { href: '/', label: 'Explorar', icon: MapIcon },
        { href: '/clans', label: 'Clanes', icon: Shield },
        { href: '/challenges/create', label: 'Retos', icon: Trophy },
    ]

    return (
        <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-[100] border-b border-gray-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="bg-black p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                            <Trophy className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-black text-xl uppercase italic tracking-tighter text-gray-900">
                            CrossFit<span className="text-blue-600">App</span>
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-gray-600 hover:text-black hover:bg-gray-50 transition-all"
                            >
                                <link.icon className="w-4 h-4" />
                                {link.label}
                            </Link>
                        ))}

                        <div className="h-4 w-[1px] bg-gray-200 mx-2" />

                        {user ? (
                            <button
                                onClick={logout}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
                            >
                                <LogOut className="w-4 h-4" />
                                Salir
                            </button>
                        ) : (
                            <div className="flex items-center gap-2 ml-2">
                                <Link href="/login" className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-black">
                                    Entrar
                                </Link>
                                <Link
                                    href="/signup"
                                    className="bg-black text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-gray-800 shadow-md shadow-gray-200 active:scale-95 transition-all"
                                >
                                    Registro
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 rounded-xl hover:bg-gray-50 text-gray-600"
                        >
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <div className="md:hidden bg-white border-t border-gray-50 animate-in slide-in-from-top duration-200">
                    <div className="px-4 pt-2 pb-6 space-y-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-4 py-4 rounded-2xl text-base font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                            >
                                <link.icon className="w-5 h-5 text-blue-600" />
                                {link.label}
                            </Link>
                        ))}

                        <div className="pt-4 border-t border-gray-50 mt-2">
                            {user ? (
                                <button
                                    onClick={logout}
                                    className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-base font-bold text-red-500 hover:bg-red-50"
                                >
                                    <LogOut className="w-5 h-5" />
                                    Cerrar Sesión
                                </button>
                            ) : (
                                <div className="grid grid-cols-2 gap-3 p-2">
                                    <Link
                                        href="/login"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700"
                                    >
                                        <LogIn className="w-4 h-4" />
                                        Entrar
                                    </Link>
                                    <Link
                                        href="/signup"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-black text-white text-sm font-bold shadow-lg shadow-gray-200"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        Registro
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    )
}
