import type { ReactNode } from 'react'
export const inputClass = 'w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'
export const buttonClass = 'w-full rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700'
export const linkClass = 'font-semibold text-emerald-700 hover:underline'
export function Shell({ title, children }: { title: string, children: ReactNode }) {
  return <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900 flex items-center justify-center">
    <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm space-y-5 border border-slate-200">
      <div className="flex items-center gap-3"><span className="rounded-2xl bg-emerald-600 text-white font-bold text-3xl w-12 h-12 grid place-items-center">¢</span><div><p className="font-extrabold text-xl">Centsible</p><p className="text-sm text-slate-500">Financial Literacy App</p></div></div>
      <h1 className="text-2xl font-extrabold">{title}</h1>{children}
    </section>
  </main>
}
export function Notice({ text }: { text?: string }) {
  return text ? <p role="status" className="rounded-xl bg-slate-100 p-3 text-sm text-slate-800">{text}</p> : null
}
export function EmailField() {
  return <label className="block font-semibold text-sm">Email<input name="email" type="email" autoComplete="email" maxLength={254} required className={inputClass}/></label>
}
export function PasswordField({ isNew = false, confirm = false }: { isNew?: boolean, confirm?: boolean }) {
  return <label className="block font-semibold text-sm">{confirm ? 'Confirm password' : isNew ? 'New password (12+ characters)' : 'Password'}<input name={confirm ? 'confirm' : 'password'} type="password" autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? 12 : undefined} maxLength={128} required className={inputClass}/></label>
}
export type SearchProps = { searchParams: Promise<{ message?: string | string[] }> }
export async function getMessage(params: SearchProps['searchParams'], messages: Record<string,string>) {
  const { message } = await params
  return typeof message === 'string' && Object.hasOwn(messages, message) ? messages[message] : undefined
}
