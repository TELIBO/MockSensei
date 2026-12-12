"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { chatSession } from "@/utils/GroqAIModal";
import { LoaderCircle, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "@clerk/nextjs";
import moment from "moment";
import { useRouter } from "next/navigation";

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [interviewRound, setInterviewRound] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [jobQuestions, setJobQuestions] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useUser();

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const inputPrompt = `
Job position: ${jobPosition},
Interview round: ${interviewRound},
Job Description: ${jobDesc},
Years of Experience: ${jobExperience}.
Based on the job position, description, and experience, give us exactly ${jobQuestions} verbal interview questions with their answers.
Return ONLY a valid JSON array of objects, where each object has exactly:
- "question": string
- "answer": string
No markdown, no explanations, no extra text — just the JSON array.
`;

      const result = await chatSession.sendMessage(inputPrompt);
      const questions = JSON.parse(result.response.text());

      if (
        !Array.isArray(questions) ||
        questions.length !== Number(jobQuestions) ||
        questions.some(
          (question) =>
            typeof question?.question !== "string" ||
            typeof question?.answer !== "string"
        )
      ) {
        throw new Error("Groq returned interview questions in an invalid format.");
      }

      const jsonMockResp = JSON.stringify(questions);
      const response = await db
        .insert(MockInterview)
        .values({
          mockId: uuidv4(),
          jsonMockResp,
          interviewRound,
          jobPosition,
          jobDesc,
          jobExperience,
          createdBy: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format("DD-MM-yyyy"),
        })
        .returning({ mockId: MockInterview.mockId });

      if (response?.[0]?.mockId) {
        setOpenDialog(false);
        router.push("/dashboard/interview/" + response[0].mockId);
      }
    } catch (error) {
      console.error("Failed to generate interview:", error);
      toast.error(error.message || "Failed to generate interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenDialog(true)}
        className="group flex min-h-48 w-full items-center gap-5 rounded-2xl border border-dashed border-primary/35 bg-white p-6 text-left shadow-sm transition hover:border-primary hover:bg-accent/40 hover:shadow-md focus-visible:outline-none"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary transition group-hover:scale-105">
          <Plus className="h-6 w-6" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-lg font-semibold text-slate-950">
            Create a practice session
          </span>
          <span className="mt-1 block max-w-sm text-sm leading-6 text-muted-foreground">
            Choose a role and interview type to generate questions tailored to
            your goals.
          </span>
        </span>
      </button>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-h-[90vh] max-w-2xl gap-0 overflow-y-auto rounded-3xl p-0">
          <DialogHeader className="border-b bg-muted/40 px-6 py-6 text-left sm:px-8">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight">
              Design your practice session
            </DialogTitle>
            <DialogDescription className="max-w-xl leading-6">
              A few details help us make the questions relevant to the role
              you’re preparing for.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-5 px-6 py-6 sm:px-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="interview-round"
                  className="text-sm font-medium text-slate-800"
                >
                  Interview round
                </label>
                <Select
                  required
                  value={interviewRound}
                  onValueChange={setInterviewRound}
                >
                  <SelectTrigger
                    id="interview-round"
                    className="h-12 rounded-xl bg-white"
                  >
                    <SelectValue placeholder="Choose a round" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hr round">HR round</SelectItem>
                    <SelectItem value="technical round">
                      Technical round
                    </SelectItem>
                    <SelectItem value="telephonic round">
                      Telephonic round
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="job-position"
                  className="text-sm font-medium text-slate-800"
                >
                  Job role
                </label>
                <Input
                  id="job-position"
                  placeholder="e.g. Full-stack developer"
                  required
                  value={jobPosition}
                  onChange={(event) => setJobPosition(event.target.value)}
                  className="h-12 rounded-xl bg-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="job-description"
                className="text-sm font-medium text-slate-800"
              >
                Role description or technology stack
              </label>
              <Textarea
                id="job-description"
                placeholder="e.g. React, Node.js, APIs, and SQL"
                required
                value={jobDesc}
                onChange={(event) => setJobDesc(event.target.value)}
                className="min-h-24 resize-y rounded-xl bg-white"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="job-experience"
                  className="text-sm font-medium text-slate-800"
                >
                  Years of experience
                </label>
                <Input
                  id="job-experience"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g. 3"
                  required
                  value={jobExperience}
                  onChange={(event) => setJobExperience(event.target.value)}
                  className="h-12 rounded-xl bg-white"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="job-question-count"
                  className="text-sm font-medium text-slate-800"
                >
                  Number of questions
                </label>
                <Input
                  id="job-question-count"
                  type="number"
                  min="1"
                  max="10"
                  step="1"
                  placeholder="Choose 1–10"
                  required
                  value={jobQuestions}
                  onChange={(event) => setJobQuestions(event.target.value)}
                  className="h-12 rounded-xl bg-white"
                />
              </div>
            </div>

            <DialogFooter className="border-t pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenDialog(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" className="gap-2" disabled={loading}>
                {loading ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Generating questions
                  </>
                ) : (
                  "Create interview"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AddNewInterview;
