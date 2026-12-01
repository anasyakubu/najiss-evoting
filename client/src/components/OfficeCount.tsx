import type { PositionResult } from '@/types';
import { initials } from '@/lib/utils';

export function OfficeCount({ position }: { position: PositionResult }) {
  return <section className="card p-5">
    <header className="flex items-baseline justify-between gap-3">
      <h2 className="font-display text-lg font-semibold">{position.title}</h2>
      <span className="text-sm text-green-700">{position.outcome}</span>
    </header>
    {position.candidates.map(c => <div key={c.candidateId} className="mt-4 border-t pt-3">
      <div className="flex items-center justify-between gap-3">
        <strong className="flex items-center gap-2">
          {c.imageUrl ? <img className="h-8 w-8 rounded-full object-cover" src={c.imageUrl} alt="" /> :
            <span className="rounded-full bg-green-50 p-2 text-xs">{initials(c.fullName)}</span>}
          {c.fullName}
        </strong>
        <span>{c.votes} {c.votes === 1 ? 'vote' : 'votes'}</span>
      </div>
      {position.candidates.length > 1 && <div className="mt-2 flex items-center gap-3">
        <progress className="h-2 w-full accent-green-700" max={100} value={c.percentage} aria-label={c.fullName + ' vote share'} /><small>{c.percentage}%</small>
      </div>}
      {c.isWinner && <strong className="text-green-700">Winner</strong>}
      {position.outcome === 'Tie' && c.votes === position.candidates[0].votes && <strong>Tied for first</strong>}
    </div>)}
  </section>;
}

