import Link from 'next/link'
import type { ReactNode } from 'react'

export function LearnerShell({ active, children }: { active: 'path'|'profile'|'friends', children: ReactNode }) {
  const tabs = [{ id: 'path', title: 'Path', icon: '🗺️' }, { id: 'profile', title: 'Profile', icon: '👤' }, { id: 'friends', title: 'Friends', icon: '👥' }] as const
  return <main className="min-h-dvh bg-[#eef2f7] text-[#16253b] sm:p-6">
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col bg-white sm:min-h-[85vh] sm:rounded-[28px] sm:border sm:border-slate-200 sm:shadow-sm">
      <header className="flex items-center justify-between border-b border-slate-100 gap-2 px-4 py-4 sm:px-5"><Link href="/path" className="flex items-center gap-3 font-extrabold text-xl"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1fa971] text-white text-2xl shadow-[0_3px_0_#128557]">¢</span>Centsible</Link><span className="hidden text-right text-xs font-bold text-[#128557] sm:block">FINANCIAL LITERACY</span></header>
      <section className="flex-1 px-5 py-6 sm:px-9">{children}</section>
      <nav aria-label="Main navigation" className="sticky bottom-0 z-10 grid grid-cols-3 gap-2 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:rounded-b-[28px]">
        {tabs.map(tab => <Link key={tab.id} href={'/'+tab.id} aria-current={active===tab.id?'page':undefined} className={'rounded-xl py-2 text-center text-xs font-extrabold '+(active===tab.id?'bg-[#e6f7ef] text-[#128557]':'text-slate-500 hover:bg-slate-50')}><span aria-hidden className="block text-xl">{tab.icon}</span>{tab.title}</Link>)}
      </nav>
    </div>
  </main>
}
