import Link from 'next/link'
import type { Stats } from '@/lib/learning/data'
export const primaryButton='block w-full rounded-2xl border-b-4 border-[#128557] bg-[#1fa971] px-4 py-3 text-center font-extrabold text-white hover:bg-[#128557] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128557]'
export function LearningStats({stats}:{stats:Stats}) {
 return <div className="grid grid-cols-2 gap-2 text-sm font-extrabold"><Link href="/activity" className="rounded-2xl border border-orange-200 bg-orange-50 p-3 text-orange-800 hover:underline focus-visible:ring-2 focus-visible:ring-orange-500">🔥 {stats.streak} day streak<span className="mt-1 block text-xs font-medium">View calendar →</span></Link><Link href="/rewards" className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-amber-800 hover:underline focus-visible:ring-2 focus-visible:ring-amber-500">¢ {stats.cents} virtual cents<span className="mt-1 block text-xs font-medium">View history →</span></Link></div>
}
export function Choices({options}:{options:string[]}) {
 return <fieldset className="space-y-3"><legend className="mb-2 text-sm font-bold text-slate-600">Select one answer</legend>{options.map((option,i)=><label key={i} className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-slate-200 p-4 font-bold has-checked:border-[#1fa971] has-checked:bg-[#e6f7ef]"><input type="radio" name="choice" value={i+1} required className="h-5 w-5 accent-[#128557]"/>{option}</label>)}</fieldset>
}
export function Feedback({correct,explanation,reward}:{correct:boolean;explanation:string;reward:number}) {
 return <section role="status" className={'rounded-2xl border p-4 '+(correct?'border-green-200 bg-[#e6f7ef] text-[#128557]':'border-red-200 bg-red-50 text-red-800')}><h2 className="text-xl font-extrabold">{correct?'✓ Spot on!':'Not quite'}</h2><p className="mt-2 text-sm leading-relaxed">{explanation}</p>{correct&&<p className="mt-2 font-bold">¢ {reward} virtual cents earned</p>}</section>
}
