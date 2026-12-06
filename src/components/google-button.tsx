import { googleSignIn } from '@/lib/auth/actions'

export function GoogleButton() {
  return <form action={googleSignIn}>
    <button className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-slate-200 bg-white p-3 font-bold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
      <span aria-hidden="true" className="text-lg font-bold text-blue-700">G</span> Continue with Google
    </button>
  </form>
}
