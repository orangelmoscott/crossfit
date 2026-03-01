import "./globals.css";
import NotificationListener from '@/components/NotificationListener'
import { Toaster } from 'sonner'

export const metadata = {
    title: "CrossFit Challenges",
    description: "App de retos"
};

import { AppNav } from '../components/AppNav';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="es" suppressHydrationWarning>
            <body>
                <NotificationListener />
                <Toaster />
                <div className="pb-20 md:pb-0 md:pt-16 min-h-screen">
                    {children}
                </div>
                <AppNav />
            </body>
        </html>
    );
}
