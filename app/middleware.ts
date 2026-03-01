import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
    const res = NextResponse.next()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get: (name) => req.cookies.get(name)?.value,
                set: (name, value, options) =>
                    res.cookies.set({ name, value, ...options }),
                remove: (name, options) =>
                    res.cookies.set({ name, value: '', ...options })
            }
        }
    )

    const { data } = await supabase.auth.getUser()
    const url = req.nextUrl.clone()

    if (!data.user && (req.nextUrl.pathname.startsWith('/dashboard') || req.nextUrl.pathname.startsWith('/admin'))) {
        return NextResponse.redirect(new URL('/login', req.url))
    }

    if (data.user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role, is_banned')
            .eq('id', data.user.id)
            .single()

        if (profile?.is_banned) {
            // Si el usuario está baneado, no lo dejamos pasar al dashboard o admin
            if (url.pathname.startsWith('/dashboard') || url.pathname.startsWith('/admin')) {
                return NextResponse.redirect(new URL('/login?error=blocked', req.url))
            }
        }

        if (url.pathname.startsWith('/admin') && profile?.role !== 'admin') {
            return NextResponse.redirect(new URL('/dashboard', req.url))
        }
    }

    return res
}
