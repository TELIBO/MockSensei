"use client";

import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import { desc, eq } from "drizzle-orm";
import { ClipboardList } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import InterviewItemCard from "./InterviewItemCard";

function InterviewList() {
  const { user } = useUser();
  const [interviewList, setInterviewList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    let isCurrent = true;
    const getInterviewList = async () => {
      setIsLoading(true);
      setLoadError(false);
      try {
        const result = await db
          .select()
          .from(MockInterview)
          .where(
            eq(MockInterview.createdBy, user.primaryEmailAddress?.emailAddress)
          )
          .orderBy(desc(MockInterview.id));

        if (isCurrent) {
          setInterviewList(result);
        }
      } catch (error) {
        console.error("Failed to load interview history:", error);
        if (isCurrent) {
          setLoadError(true);
          toast.error("Could not load your interview history.");
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    getInterviewList();
    return () => {
      isCurrent = false;
    };
  }, [user]);

  const removeInterviewHistory = async (mockId) => {
    try {
      await db.delete(MockInterview).where(eq(MockInterview.mockId, mockId));
      setInterviewList((current) =>
        current.filter((interview) => interview.mockId !== mockId)
      );
      toast.success("Interview removed.");
    } catch (error) {
      console.error("Failed to remove interview:", error);
      toast.error("Could not remove this interview.");
    }
  };

  return (
    <section aria-labelledby="recent-sessions-title" className="space-y-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="recent-sessions-title"
            className="text-xl font-semibold tracking-tight text-slate-950"
          >
            Recent practice sessions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick up where you left off or review past feedback.
          </p>
        </div>
        {!isLoading && !loadError && interviewList.length > 0 && (
          <p className="text-sm font-medium text-muted-foreground">
            {interviewList.length}{" "}
            {interviewList.length === 1 ? "session" : "sessions"}
          </p>
        )}
      </div>

      {isLoading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Loading practice sessions"
        >
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-2xl border bg-white"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-5 py-6 text-sm text-destructive">
          Your practice sessions could not be loaded. Refresh the page to try
          again.
        </div>
      ) : interviewList.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {interviewList.map((interview) => (
            <InterviewItemCard
              interview={interview}
              key={interview.mockId}
              removeInterviewHistory={removeInterviewHistory}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-white px-6 py-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-semibold text-slate-950">
            Your sessions will appear here
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            Create a practice session above. Your questions and feedback will
            stay easy to find here.
          </p>
        </div>
      )}
    </section>
  );
}

export default InterviewList;
