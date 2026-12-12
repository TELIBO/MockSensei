import React from "react";
import AddNewInterview from "./_components/AddNewInterview";
import InterviewList from "./_components/InterviewList";

function Dashboard() {
  return (
    <div className="space-y-10 pt-10 sm:pt-12">
      <section className="flex flex-col justify-between gap-6 border-b border-border/70 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">
            Your practice space
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-2 max-w-xl text-base leading-7 text-muted-foreground">
            Create a focused mock interview or revisit a session to keep
            improving.
          </p>
        </div>
      </section>

      <section aria-label="Create an interview">
        <AddNewInterview />
      </section>

      <InterviewList />
    </div>
  );
}

export default Dashboard;