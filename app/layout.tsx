import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'everyone producer — Your sound. Your rules.', description: 'Find YouTube beats by artist, tempo, key, instruments, and the terms published by the creator.', icons: {icon:'/favicon.svg'} };
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>;}
