import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'everyone producer — Your sound. Your rules.', description: '先定义你的声音。按参考歌手、BPM、Key、乐器和作者声明的授权寻找 YouTube beats。', icons: {icon:'/favicon.svg'} };
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="zh-CN"><body>{children}</body></html>;}
