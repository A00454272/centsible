import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Centsible — Financial Literacy',
  description: 'Build financial confidence, one lesson at a time.',
  icons: { icon: '/centsible.svg' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return <html lang="en" className="h-full antialiased"><body className="min-h-full flex flex-col">{children}</body></html>
}
