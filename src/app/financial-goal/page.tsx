import { redirect } from 'next/navigation'
import { getLearner } from '@/lib/learner/session'
import { saveGoal } from '@/lib/learner/actions'
import { Shell, Notice, buttonClass, getMessage, type SearchProps } from '@/components/auth-ui'

export default async function FinancialGoal({ searchParams }: SearchProps) {
  const { supabase, profile, details, goal } = await getLearner()
  if (!profile || !details) redirect('/dashboard')
  const { data: goals, error } = await supabase.from('financial_goals').select('id,title,description').order('sort_order')
  const message = await getMessage(searchParams, { invalid:'Select a valid financial goal.', failed:'Could not save your goal. Try again.' })
  return <Shell title="What is your primary financial goal?">
    <div className="h-2 rounded-full bg-[#1fa971]"/>
    <p className="text-sm text-slate-600">We will highlight a recommended level for your goal. Complete the earlier lessons to unlock it in sequence.</p>
    <Notice text={message ?? (error ? 'Could not load goals. Verify the onboarding SQL.' : undefined)}/>
    <form action={saveGoal} className="space-y-3">
      <fieldset className="space-y-3"><legend className="sr-only">Choose your financial goal</legend>
      {goals?.map(g => <label key={g.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-slate-200 p-4 has-checked:border-[#1fa971] has-checked:bg-[#e6f7ef]"><input type="radio" name="goal_id" value={g.id} defaultChecked={goal?.goal_id===g.id} required className="accent-[#1fa971]"/><span><span className="block font-bold text-sm">{g.title}</span><span className="block text-xs text-slate-500">{g.description}</span></span></label>)}
      </fieldset>
      <button disabled={!goals?.length} className={buttonClass+' disabled:opacity-50'}>Continue →</button>
    </form>
  </Shell>
}
