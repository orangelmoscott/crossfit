'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Map, Trophy, Shield, User, Home } from 'lucide-react';
import { cn } from '../lib/utils'; // Assuming you have a utils folder or use clsx

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Mapa', href: '/map', icon: Map },
    { name: 'Retos', href: '/challenges', icon: Trophy },
    { name: 'Clanes', href: '/clans', icon: Shield },
];

// export default function AppNav() {
export function AppNav() {
    const pathname = usePathname();

    // No mostrar en login/signup
    if (pathname === '/login' || pathname === '/signup' || pathname === '/') return null;

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-4 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
            <div className="max-w-md mx-auto flex justify-between items-center h-16 px-6">
                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center justify-center w-full h-full text-xs font-medium transition-colors",
                                isActive ? "text-black" : "text-gray-500 hover:text-gray-900"
                            )}
                        >
                            <Icon className={cn("w-6 h-6 mb-1", isActive && "stroke-2")} />
                            <span className="hidden xs:block">{item.name}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

// Simple clsx equivalent if utils not available
function clsx(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}
