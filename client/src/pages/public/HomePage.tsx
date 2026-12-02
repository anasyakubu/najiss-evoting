import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ShieldCheck,
  Lock,
  UserCheck,
  FileCheck2,
  ArrowRight,
  ListChecks,
  Vote,
  ClipboardCheck,
} from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { ElectionCard } from '@/components/ElectionCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { BrandMark } from '@/components/Brand';
import Logo from "@/assets/najiss-logo.jpg"

export function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    refetchInterval: 15_000,
    refetchOnMount: "always",
    queryKey: qk.publicElections('active', 1),
    queryFn: () => publicApi.listElections('active', 1),
  });

  const active = data?.data ?? [];

  return (
    <div>
      <section className="election-masthead">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:grid-cols-[1fr_auto] sm:py-16">
          <div>
            <p className="text-sm font-semibold text-green-800">NAJISS · Independent Electoral Committee</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-green-950 sm:text-6xl">NAJISS BUK elections</h1>
            <p className="mt-4 max-w-xl leading-relaxed text-charcoal-700">The official voting portal of the National Association of Jigawa State Students at Bayero University Kano. Sign in with your registration number and local government area to vote.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/elections" className="btn-primary">View elections <ArrowRight size={18} /></Link>
              <Link to="/register" className="btn-secondary">Register to vote</Link>
            </div>
          </div>
          <img src={Logo} alt="NAJISS National Body seal" className="masthead-seal" />
        </div>
      </section>

      {/* Active elections */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-900">Active elections</h2>
            <p className="mt-1 text-charcoal-500">Elections currently open for voting.</p>
          </div>
          <Link to="/elections" className="hidden text-sm font-medium text-green-700 hover:text-green-800 sm:block">
            View all
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : isError ? (
          <div role="alert" className="card col-span-full p-6">
            <p>We couldn't load the elections.</p>
            <button className="btn-secondary mt-3" onClick={() => refetch()}>Try again</button>
          </div>
        ) : active.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState
                icon={Vote}
                title="No active elections right now"
                description="Check back soon or browse scheduled and past elections."
                action={
                  <Link to="/elections" className="btn-secondary">
                    Browse all elections
                  </Link>
                }
              />
            </div>
          ) : (
            active.map((e) => <ElectionCard key={e.id} election={e} />)
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-charcoal-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">How voting works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {[
              { icon: UserCheck, title: 'Verify & register', text: 'Confirm your identity using your NAJISS registration number.' },
              { icon: ListChecks, title: 'Review candidates', text: 'Read manifestos and profiles for every position on the ballot.' },
              { icon: Vote, title: 'Cast your vote', text: 'Select one candidate per position and submit your secure ballot.' },
              { icon: ClipboardCheck, title: 'Get your receipt', text: 'Receive a unique receipt code confirming your vote was counted.' },
            ].map((s, i) => (
              <div key={s.title} className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50">
                  <s.icon size={22} className="text-green-700" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gold-600">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-charcoal-900">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-charcoal-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Built for trust and ballot privacy
            </h2>
            <p className="mt-3 text-charcoal-600">
              Every safeguard in this platform exists to protect the integrity of your vote and the
              confidentiality of your choices. The committee cannot see who you voted for — ballots
              are recorded separately from voter identities.
            </p>
            <ul className="mt-6 space-y-4">
              {[
                { icon: Lock, title: 'Anonymous ballots', text: 'Your selections are stored with no link to your identity. Nobody can trace a ballot back to you.' },
                { icon: ShieldCheck, title: 'One vote per student', text: 'Enforced at the database level with unique constraints — duplicate voting is impossible.' },
                { icon: FileCheck2, title: 'Verified eligibility', text: 'Only students in the official NAJISS register may register and vote.' },
              ].map((f) => (
                <li key={f.title} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50">
                    <f.icon size={18} className="text-green-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-charcoal-900">{f.title}</h3>
                    <p className="text-sm text-charcoal-500">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck size={28} className="text-green-700" />
              <h3 className="font-display text-lg font-semibold text-charcoal-900">
                Your privacy, guaranteed
              </h3>
            </div>
            <div className="mt-5 space-y-4 text-sm text-charcoal-600">
              <p className="rounded-md border border-charcoal-200 bg-charcoal-50 p-4">
                When you vote, the system records two separate things: a <strong>receipt</strong> that
                marks you as having voted, and an anonymous <strong>ballot</strong> containing only
                your selections. These are never connected.
              </p>
              <p>
                This means turnout can be verified and results can be tallied accurately, while it
                remains impossible for anyone — including administrators — to know how any individual
                voted.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
