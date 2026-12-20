import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import React from 'react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { Analytics } from '@vercel/analytics/react'
import manifest from '@/app/manifest.ts'
import Navbar from '@/komponenter/navigasjon/Navbar.tsx'

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ['latin'],
    variable: '--font-sans',
    display: 'swap',
})

export const metadata: Metadata = {
    title: 'Bækkelaget botkasse',
    description: 'Oversikt over bøter for spillere i bsk sitt A-lag',
    openGraph: {
        title: 'Bækkelaget botkasse',
        description: 'Oversikt over bøter for spillere i bsk sitt A-lag',
        images: 'https://5bxxn0af98q9ysmf.public.blob.vercel-storage.com/ikoner/bsk-logo-full-stor-icgelOv4C6VMPTJ76EXCsDVhOhWCXo',
        type: 'website',
        url: 'https://bsk.botkasse.no/',
        siteName: 'Bækkelaget botkasse',
    },
    twitter: {
        site: 'https://bsk.botkasse.no/',
        card: 'summary_large_image',
        title: 'Bækkelaget botkasse',
        images: [
            'https://5bxxn0af98q9ysmf.public.blob.vercel-storage.com/ikoner/bsk-logo-full-stor-icgelOv4C6VMPTJ76EXCsDVhOhWCXo',
        ],
        description: 'Oversikt over bøter for spillere i bsk sitt A-lag',
    },
    icons: [{ rel: 'apple-touch-icon', url: '/apple-touch-icon.png' }],
    manifest: JSON.stringify(manifest()),
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="no" className={plusJakartaSans.variable}>
            <body className="antialiased">
                <Navbar />
                <main className="pt-20 pb-24 sm:pb-8 max-w-3xl mx-auto">{children}</main>
                <SpeedInsights />
                <Analytics />
            </body>
        </html>
    )
}
