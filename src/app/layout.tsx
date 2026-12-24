import type { Metadata } from 'next';
import './globals.css';
import 'lenis/dist/lenis.css';
import { SmoothScroll } from '@/components/smooth-scroll';
export const metadata: Metadata = { title: 'TravelFund — Vacation Savings Planner', description: 'Rencanakan perjalanan impian dan kumpulkan tabungannya sedikit demi sedikit.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body><SmoothScroll>{children}</SmoothScroll></body></html>; }
