import { SignIn } from "@clerk/nextjs";
import { ArrowRight, AudioLines, Target, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function SignInPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid min-h-[min(760px,calc(100vh-8rem))] max-w-6xl overflow-hidden rounded-3xl border bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[1fr_0.88fr]">
        <section className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14">
          <Link
            href="/"
            className="mb-9 inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />
            Back to MockMantra
          </Link>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Welcome back
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Sign in to keep growing
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Pick up your interview practice and keep your progress in one place.
          </p>
          <div className="mt-8">
            <SignIn />
          </div>
        </section>

        <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-violet-700/50 via-slate-950 to-slate-950"
          />
          <div className="relative">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-violet-200 ring-1 ring-white/15">
              <Target className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.15em] text-violet-200">
              Prepare with intention
            </p>
            <h2 className="mt-3 max-w-sm text-3xl font-bold leading-tight">
              A little practice can change how you show up.
            </h2>
          </div>
          <div className="relative space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <AudioLines className="h-5 w-5 text-violet-200" aria-hidden="true" />
              <p className="text-sm text-slate-200">
                Practice answers in your own words.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <TrendingUp className="h-5 w-5 text-violet-200" aria-hidden="true" />
              <p className="text-sm text-slate-200">
                Turn feedback into a clearer next step.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
