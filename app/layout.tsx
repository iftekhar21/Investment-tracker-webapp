import type { Metadata } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'Investment Tracker', description: 'Personal investment tracker' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>)
}
