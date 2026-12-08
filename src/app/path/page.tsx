import Link from 'next/link'
import { LearnerShell } from '@/components/learner-ui'
import { LearningStats } from '@/components/learning-ui'
import { isUnlocked, loadLearning } from '@/lib/learning/data'

// Follow the prototype: the journey starts at the bottom and climbs upward.
export default async function PathPage() {
  const { profile, lessons, results, stats, dailyResult, goal, levels: catalog } = await loadLearning()
  const completedIds = new Set(results.filter(r => r.completed_at).map(r => r.lesson_id))
  const levels = catalog.map(({name,level_no}) => {
    const group = lessons.filter(lesson => lesson.level_no === level_no)
    const completed = group.filter(lesson => completedIds.has(lesson.id)).length
    const done = group.length > 0 && completed === group.length
    const next = group.find(lesson => !completedIds.has(lesson.id) && isUnlocked(lesson.id, lessons, results))
    const target = next ?? group.find(lesson => completedIds.has(lesson.id) && isUnlocked(lesson.id, lessons, results))
    return { name, number: level_no, group, completed, done, next, target }
  })
  const height = Math.max(180, (levels.length - 1) * 88 + 104)
  const pattern = [{x:40,side:'right'},{x:66,side:'left'},{x:34,side:'right'},{x:65,side:'left'}] as const
  const positions = levels.map((_,i)=>({...pattern[i%pattern.length],y:height-52-i*88}))
  const current = levels.find(level => level.next)
  const goalLevels: Record<string,number> = {budget:2,spending:2,emergency:3,credit:4,investing:5}
  const recommended = levels.find(level => level.number === goalLevels[goal?.goal_id ?? ''])
  const finished = lessons.length > 0 && levels.every(level => level.done)
  const progress = lessons.length ? Math.min(100, Math.max(0, stats.lessons / lessons.length * 100)) : 0

  return (
    <LearnerShell active="path">
      <LearningStats stats={stats} />
      <h1 className="mt-5 text-2xl font-extrabold">Your learning path</h1>
      <p className="mt-1 text-sm text-slate-600">Welcome, @{profile!.username}! Start at the bottom and work your way up.</p>

      <Link href="/daily-check" className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-[#bcebd6] bg-[#e6f7ef] p-3 transition-colors hover:border-[#1fa971] sm:p-4">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-xl">⚡</span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-[#128557]">Daily Quick Check</span>
          <span className="block text-xs text-slate-600 sm:text-sm">{dailyResult ? 'Completed today · View result' : 'Answer today’s question and earn 5 virtual cents'}</span>
        </span>
        <span aria-hidden="true" className="font-bold text-[#128557]">→</span>
      </Link>

      {recommended && <section className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[#128557]">Recommended for your goal</p>
        <p className="mt-1 font-bold">Level {recommended.number} · {recommended.name}</p>
        <p className="mt-1 text-sm text-slate-600">{recommended.done ? 'You completed this level. Review it anytime.' : recommended.target ? 'Continue here to work toward your goal.' : 'Complete the earlier lessons to unlock this recommendation.'}</p>
        {recommended.target && <Link className="mt-2 inline-block font-bold text-[#128557] underline" href={`/lessons/${recommended.target.id}`}>{recommended.done ? 'Review lesson' : 'Continue learning'} →</Link>}
      </section>}
      <section aria-labelledby="journey-heading" className="mt-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="journey-heading" className="text-xs font-extrabold tracking-wide text-[#128557]">{finished ? 'PATH COMPLETED!' : current ? `LEVEL ${current.number} · ${current.name.toUpperCase()}` : 'YOUR JOURNEY'}</h2>
            <p className="mt-1 text-xs text-slate-500">{finished ? 'Great work! Review any level below.' : 'Complete each level to unlock the next.'}</p>
          </div>
          <span className="shrink-0 text-right text-xs font-bold text-slate-600">{stats.lessons}/{lessons.length} lessons</span>
        </div>
        <div role="progressbar" aria-label="Completed lessons" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-[#1fa971]" style={{ width: `${progress}%` }} />
        </div>

        <ol className="relative mx-auto mt-3 w-full max-w-[440px]" style={{height}} aria-label="Learning levels, starting at the bottom">
          <svg aria-hidden="true" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            {positions.slice(0, -1).map((position, i) => {
              const next = positions[i + 1]
              const mid = (position.y + next.y) / 2
              return <path key={i} d={`M ${position.x} ${position.y} C ${position.x} ${mid}, ${next.x} ${mid}, ${next.x} ${next.y}`} fill="none" stroke={levels[i].done ? '#1fa971' : '#dfe5ee'} strokeWidth="5" strokeLinecap="round" strokeDasharray={levels[i].done ? undefined : '2 9'} vectorEffect="non-scaling-stroke" />
            })}
          </svg>
          {levels.map((level, i) => {
            const position = positions[i]
            const available = Boolean(level.target)
            const active = current?.number === level.number
            const state = level.done ? 'Completed' : active ? 'Continue' : available ? 'Review' : level.group.length ? 'Locked' : 'Coming soon'
            const circle = level.done ? 'border-[#128557] bg-[#1fa971] text-white' : available ? 'border-[#d69b00] bg-[#f5b800] text-[#16253b] shadow-[0_0_0_6px_rgba(245,184,0,0.22)]' : 'border-[#c7d0dd] bg-[#dfe5ee] text-slate-500'
            const content = <>
              <span aria-hidden="true" className={`grid h-[58px] w-[58px] place-items-center rounded-full border-b-[5px] text-xl font-extrabold sm:h-[68px] sm:w-[68px] sm:text-2xl ${circle}`}>
                {level.done ? '✓' : available ? level.number : '🔒'}
              </span>
              <span className={`absolute top-1/2 w-[94px] -translate-y-1/2 min-[375px]:w-[108px] sm:w-[140px] ${position.side === 'right' ? 'left-full ml-2 text-left' : 'right-full mr-2 text-right'}`}>
                <span title={level.name} className="line-clamp-2 break-words text-xs font-extrabold leading-tight text-[#16253b] sm:text-sm">{level.name}</span>
                <span className={`mt-1 block text-[10px] font-bold leading-tight sm:text-xs ${active || level.done ? 'text-[#128557]' : 'text-slate-500'}`}>{state} · {level.completed}/{level.group.length}</span>
              </span>
              {active && <span aria-hidden="true" className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 shadow-sm">{level.completed ? 'CONTINUE' : 'START'}</span>}
            </>
            return (
              <li key={level.number} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${position.x}%`, top: position.y }}>
                {level.target ? (
                  <Link href={`/lessons/${level.target.id}`} aria-current={active ? 'step' : undefined} aria-label={`Level ${level.number}: ${level.name}, ${state}, ${level.completed} of ${level.group.length} lessons completed. ${level.next ? 'Open next lesson' : 'Review lesson'}.`} className="relative block rounded-full transition-transform hover:scale-105 focus-visible:scale-105 active:scale-95">
                    {content}
                  </Link>
                ) : (
                  <div className="relative" aria-label={`Level ${level.number}: ${level.name}, ${state}`}>
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-bold text-slate-600" aria-label="Path legend">
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-3 rounded-full bg-[#1fa971]" />Completed</span>
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-3 rounded-full bg-[#f5b800]" />Available</span>
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-3 rounded-full bg-[#dfe5ee]" />Locked</span>
        </div>
      </section>

      {/* Keep access to individual lessons without crowding the map. */}
      <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-extrabold text-[#128557]">View all lessons &amp; review progress</summary>
        <div className="mt-4 space-y-4">
          {levels.map(level => (
            <details key={level.number} className="rounded-xl border border-slate-200 p-3">
              <summary className="cursor-pointer break-words text-sm font-extrabold">{level.number}. {level.name} · {level.completed}/{level.group.length}</summary>
              {!level.group.length && <p className="mt-2 text-sm text-slate-500">Coming soon</p>}
              <ul className="ml-2 mt-3 space-y-2 border-l-2 border-slate-200 pl-3">
                {level.group.map(lesson => {
                  const complete = completedIds.has(lesson.id)
                  return <li key={lesson.id}>{isUnlocked(lesson.id, lessons, results) ? (
                    <Link href={`/lessons/${lesson.id}`} className="flex items-center justify-between gap-2 rounded-xl bg-[#e6f7ef] p-3 text-sm font-bold text-[#128557] hover:bg-[#d7f0e4]">
                      <span>{lesson.title}</span><span className="shrink-0 text-xs">{complete ? '✓ Review' : 'Start →'}</span>
                    </Link>
                  ) : <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">🔒 {lesson.title}</div>}</li>
                })}
              </ul>
            </details>
          ))}
        </div>
      </details>
    </LearnerShell>
  )
}
