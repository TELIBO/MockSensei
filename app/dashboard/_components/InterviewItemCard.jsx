"use client";

import { Button } from "@/components/ui/button";
import { CalendarDays, Play, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

function InterviewItemCard({ interview, removeInterviewHistory }) {
  const router = useRouter();

  const onStart = () => {
    router.push("/dashboard/interview/" + interview?.mockId);
  };

  const onFeedbackPress = () => {
    router.push("/dashboard/interview/" + interview.mockId + "/feedback");
  };

  return (
    <article className="group flex min-h-56 flex-col rounded-2xl border bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Practice session
          </p>
          <h3 className="mt-2 truncate text-lg font-semibold text-slate-950">
            {interview?.jobPosition}
          </h3>
        </div>
        <button
          type="button"
          aria-label={`Delete ${interview?.jobPosition} practice session`}
          onClick={() => removeInterviewHistory(interview?.mockId)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium capitalize text-accent-foreground">
          {interview?.interviewRound}
        </span>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          {interview?.jobExperience} years experience
        </span>
      </div>

      <div className="mt-auto flex items-center gap-2 pt-5 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
        <span>Created {interview?.createdAt || "date unavailable"}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4">
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          onClick={onFeedbackPress}
        >
          Review feedback
        </Button>
        <Button size="sm" className="w-full gap-1.5" onClick={onStart}>
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Start
        </Button>
      </div>
    </article>
  );
}

export default InterviewItemCard;
