"use client";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { ArrowLeft, ChevronDown, MessageSquareText, Sparkles } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

function Feedback({ params }) {
  const [feedbackList, setFeedbackList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    const getFeedback = async () => {
      try {
        const result = await db
          .select()
          .from(UserAnswer)
          .where(eq(UserAnswer.mockIdRef, params.interviewId))
          .orderBy(UserAnswer.id);

        if (isCurrent) {
          setFeedbackList(result);
        }
      } catch (error) {
        console.error("Failed to load interview feedback:", error);
        if (isCurrent) {
          setLoadError(true);
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    getFeedback();
    return () => {
      isCurrent = false;
    };
  }, [params.interviewId]);

  return (
    <div className="space-y-8 py-8 sm:py-10">
      <header className="flex flex-col justify-between gap-5 border-b border-border/70 pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Your practice review
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Feedback &amp; next steps
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Reflect on each response and use the suggestions to shape your next
            practice round.
          </p>
        </div>
        <Button asChild variant="outline" className="shrink-0 gap-2">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to dashboard
          </Link>
        </Button>
      </header>

      {isLoading ? (
        <div className="space-y-4" aria-label="Loading feedback">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl border bg-white"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive">
          Feedback could not be loaded. Refresh the page to try again.
        </div>
      ) : feedbackList.length === 0 ? (
        <div className="rounded-3xl border border-dashed bg-white px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-slate-950">
            No saved answers yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Finish answering at least one question and save it to see your
            feedback here.
          </p>
          <Button asChild className="mt-5">
            <Link href={`/dashboard/interview/${params.interviewId}/start`}>
              Return to interview
            </Link>
          </Button>
        </div>
      ) : (
        <section aria-label="Answer feedback" className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            {feedbackList.length}{" "}
            {feedbackList.length === 1 ? "answer reviewed" : "answers reviewed"}
          </div>
          {feedbackList.map((item, index) => (
            <Collapsible
              key={item.id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <CollapsibleTrigger className="group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-bold text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Question {index + 1}
                  </span>
                  <span className="mt-1 block line-clamp-2 text-sm font-semibold leading-6 text-slate-900 sm:text-base">
                    {item.question}
                  </span>
                </span>
                <span className="hidden shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 sm:inline-flex">
                  {item.rating}/5
                </span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
                  aria-hidden="true"
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="border-t bg-slate-50/70 p-4 sm:p-5">
                <div className="mb-4 inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 sm:hidden">
                  Rating: {item.rating}/5
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  <article className="rounded-xl border bg-white p-4">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Your answer
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {item.userAns || "No answer text was saved."}
                    </p>
                  </article>
                  <article className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4">
                    <h2 className="text-sm font-semibold text-emerald-900">
                      Suggested answer
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {item.correctAns || "No suggested answer is available."}
                    </p>
                  </article>
                  <article className="rounded-xl border border-primary/15 bg-accent/40 p-4 lg:col-span-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Coaching feedback
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {item.feedback || "No feedback was saved for this answer."}
                    </p>
                  </article>
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </section>
      )}
    </div>
  );
}

export default Feedback;
