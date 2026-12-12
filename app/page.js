import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  ClipboardCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Header from "./dashboard/_components/Header";

const steps = [
  {
    number: "01",
    icon: ClipboardCheck,
    title: "Set your focus",
    description:
      "Choose the role, interview round, experience level, and skills you want to practice.",
  },
  {
    number: "02",
    icon: AudioLines,
    title: "Practice out loud",
    description:
      "Work through tailored questions and answer naturally with voice or text.",
  },
  {
    number: "03",
    icon: BadgeCheck,
    title: "Learn from feedback",
    description:
      "Review your answers, scores, and practical suggestions after each response.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <Header />
      <main>
        <section className="relative isolate border-b border-border/70">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-100/80 via-background to-background"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3.5 py-1.5 text-sm font-medium text-primary shadow-sm">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                A calmer way to prepare
              </div>
              <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Practice interviews with{" "}
                <span className="text-primary">purpose.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
                Build confidence one answer at a time. Practice questions
                tailored to your role, then get feedback you can put to work.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="gap-2 shadow-lg shadow-primary/20"
                >
                  <Link href="/dashboard">
                    Start practicing
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white/70">
                  <Link href="#howItWorks">See how it works</Link>
                </Button>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">
                Set your goals, practice at your pace, and keep your progress.
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-xl">
              <div
                aria-hidden="true"
                className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-violet-200/70 via-sky-100/70 to-white blur-2xl"
              />
              <div className="relative rounded-3xl border border-white/80 bg-white/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      YOUR PRACTICE SESSION
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-slate-950">
                      One question at a time
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Ready
                  </span>
                </div>
                <div className="mt-7 rounded-2xl bg-slate-950 p-5 text-white sm:p-6">
                  <p className="text-sm font-medium text-violet-200">
                    SAMPLE QUESTION
                  </p>
                  <p className="mt-3 text-lg leading-7">
                    Tell me about a challenge you solved and what you learned
                    from it.
                  </p>
                  <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                      <AudioLines
                        className="h-4 w-4 text-violet-200"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-sm text-slate-300">
                      Take a breath. Your practice starts when you’re ready.
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border bg-white p-4">
                    <p className="text-sm font-semibold text-slate-900">
                      Tailored to you
                    </p>
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                      Focus on your role and experience.
                    </p>
                  </div>
                  <div className="rounded-xl border bg-white p-4">
                    <p className="text-sm font-semibold text-slate-900">
                      Built for growth
                    </p>
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                      Turn each answer into a next step.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="howItWorks"
          className="scroll-mt-24 bg-white"
          aria-labelledby="how-it-works-title"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                A simple routine
              </p>
              <h2
                id="how-it-works-title"
                className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
              >
                Make every practice count
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                A focused process that helps you prepare, speak with confidence,
                and learn from every response.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map(({ number, icon: Icon, title, description }) => (
                <article
                  key={number}
                  className="rounded-2xl border bg-background p-6 transition-shadow hover:shadow-lg hover:shadow-slate-900/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold tracking-wider text-slate-400">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-950">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-2xl bg-slate-950 px-6 py-7 text-white sm:flex-row sm:px-8">
              <div>
                <h3 className="text-xl font-semibold">
                  Your next interview is worth preparing for.
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Start a practice session whenever you’re ready.
                </p>
              </div>
              <Button asChild size="lg" className="shrink-0 gap-2">
                <Link href="/dashboard">
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
