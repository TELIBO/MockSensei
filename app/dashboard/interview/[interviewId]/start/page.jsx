"use client";

import { Button } from "@/components/ui/button";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import QuestionsSection from "./_components/QuestionsSection";
import RecordAnswerSection from "./_components/RecordAnswerSection";

function StartInterview({ params }) {
  const [interviewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    const getInterviewDetails = async () => {
      try {
        const result = await db
          .select()
          .from(MockInterview)
          .where(eq(MockInterview.mockId, params.interviewId));

        if (!result[0]) {
          throw new Error("This practice session could not be found.");
        }

        const questions = JSON.parse(result[0].jsonMockResp);
        if (!Array.isArray(questions) || !questions.length) {
          throw new Error("This practice session has no questions.");
        }

        if (isCurrent) {
          setMockInterviewQuestion(questions);
          setInterviewData(result[0]);
        }
      } catch (error) {
        console.error("Failed to load interview:", error);
        if (isCurrent) {
          setLoadError(error.message || "Could not load this practice session.");
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    getInterviewDetails();
    return () => {
      isCurrent = false;
    };
  }, [params.interviewId]);

  if (isLoading) {
    return (
      <div className="space-y-6 py-10" aria-label="Loading practice session">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-[30rem] animate-pulse rounded-3xl border bg-white" />
          <div className="h-[30rem] animate-pulse rounded-3xl border bg-white" />
        </div>
      </div>
    );
  }

  if (loadError || !mockInterviewQuestion?.length) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-destructive">
          Unable to start
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-950">
          We couldn’t load this practice session
        </h1>
        <p className="mt-2 text-muted-foreground">
          {loadError || "Try returning to your dashboard and opening it again."}
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const isLastQuestion =
    activeQuestionIndex === mockInterviewQuestion.length - 1;

  return (
    <div className="space-y-6 py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            {interviewData?.interviewRound} practice
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {interviewData?.jobPosition}
          </h1>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-medium text-muted-foreground shadow-sm ring-1 ring-border">
          <span className="font-semibold text-slate-900">
            {activeQuestionIndex + 1}
          </span>
          of {mockInterviewQuestion.length} questions
        </span>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <QuestionsSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
        />
        <RecordAnswerSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          interviewData={interviewData}
        />
      </div>

      <nav
        aria-label="Interview question navigation"
        className="flex items-center justify-between border-t border-border/70 pt-5"
      >
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          disabled={activeQuestionIndex === 0}
          onClick={() => setActiveQuestionIndex((index) => index - 1)}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Button>

        {isLastQuestion ? (
          <Button asChild className="gap-2">
            <Link href={`/dashboard/interview/${interviewData?.mockId}/feedback`}>
              Finish interview
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button
            type="button"
            className="gap-2"
            onClick={() => setActiveQuestionIndex((index) => index + 1)}
          >
            Next question
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </nav>
    </div>
  );
}

export default StartInterview;
