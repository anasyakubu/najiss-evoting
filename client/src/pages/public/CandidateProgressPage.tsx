import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, apiErrorMessage } from '@/lib/api';
import { OfficeCount } from '@/components/OfficeCount';
import type { PositionResult } from '@/types';

type Progress = { name: string; election: string; position: PositionResult; generatedAt: string };

export function CandidateProgressPage() {
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const query = useQuery({
    queryKey: ['candidate-progress', code],
    queryFn: () => api.post<Progress>('/auth/candidate/progress', { code }),
    enabled: !!code, retry: false, gcTime: 0, refetchInterval: 15000
  });
  return <main className="mx-auto max-w-2xl px-4 py-12">
    <h1 className="font-display text-2xl font-bold">Candidate progress</h1>
    {!code ? <form className="card mt-6 p-6" onSubmit={e => { e.preventDefault(); setCode(input.trim()); setInput(''); }}>
      <label className="label" htmlFor="code">Committee-issued candidate code</label>
      <input className="input" id="code" type="password" required value={input} onChange={e => setInput(e.target.value)} />
      <button className="btn-primary mt-4">View my contest</button>
    </form> : <>
      {query.isLoading && <p>Loading vote totals…</p>}
      {query.error ? <p className="field-error">{apiErrorMessage(query.error)}</p> : query.data && <>
        <p className="my-4">{query.data.name} · {query.data.election}</p>
        <OfficeCount position={query.data.position} />
        <p className="mt-3 text-sm">Updated {new Date(query.data.generatedAt).toLocaleTimeString()}. Refreshes every 15 seconds.</p>
      </>}
      <button className="btn-secondary mt-6" onClick={() => setCode('')}>Leave candidate view</button>
    </>}
  </main>;
}

