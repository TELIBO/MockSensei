"use client";

import { Button } from "@/components/ui/button";
import { Lightbulb, Volume2 } from "lucide-react";
import React, { useEffect } from "react";

function QuestionsSection({ mockInterviewQuestion, activeQuestionIndex }) {
  const activeQuestion = mockInterviewQuestion?.[activeQuestionIndex];

  useEffect(() => {
    if (activeQuestion?.question) {
      textToSpeech(activeQuestion.question);
    }

    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeQuestion]);

  const textToSpeech = (text) => {
    if (!text || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };

  if (!mockInterviewQuestion?.length || !activeQuestion) {
    return (
      <section
        aria-label="Interview questions loading"
        className="min-h-72 animate-pulse rounded-3xl border bg-white p-6"
      >
        <div className="h-4 w-32 rounded bg-muted" />
        <div className="mt-8 h-28 rounded-2xl bg-muted" />
        <div className="mt-6 h-20 rounded-2xl bg-muted" />
      </section>
    );
  }

  return (
    <section
      aria-label="Interview question"
      className="rounded-3xl border bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Interview practice
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
            Question {activeQuestionIndex + 1}
            <span className="ml-2 text-base font-medium text-muted-foreground">
              of {mockInterviewQuestion.length}
            </span>
          </h2>
        </div>
        <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">
          Take your time
        </span>
      </div>

      <div
        className="mt-5 flex flex-wrap gap-2"
        aria-label="Question progress"
      >
        {mockInterviewQuestion.map((_, index) => (
          <span
            key={`question-${index}`}
            aria-current={activeQuestionIndex === index ? "step" : undefined}
            className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-semibold ${
              activeQuestionIndex === index
                ? "bg-primary text-primary-foreground"
                : activeQuestionIndex > index
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {index + 1}
          </span>
        ))}
      </div>

      <div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-200">
            Your question
          </p>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Read question aloud"
            title="Read question aloud"
            className="h-10 w-10 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={() => textToSpeech(activeQuestion.question)}
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
        <p className="mt-3 text-lg leading-8 sm:text-xl">
          {activeQuestion.question}
        </p>
      </div>

      <aside className="mt-5 flex gap-3 rounded-2xl border border-primary/10 bg-accent/60 p-4">
        <Lightbulb
          className="mt-0.5 h-5 w-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            A quick reminder
          </h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Structure your answer around the situation, what you did, and the
            result. You can review or edit the transcript before saving it.
          </p>
        </div>
      </aside>
    </section>
  );
}

export default QuestionsSection;
