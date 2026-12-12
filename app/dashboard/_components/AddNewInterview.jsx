"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { LoaderCircle } from "lucide-react";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "@clerk/nextjs";
import moment from "moment";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

function AddNewInterview() {
  const [openDailog, setOpenDailog] = useState(false);
  const [jobPosition, setJobPosition] = useState();
  const [interviewRound, setInterviewRound] = useState();
  const [jobDesc, setJobDesc] = useState();
  const [jobExperience, setJobExperience] = useState();
  const [loading, setLoading] = useState(false);
  const [jsonResponse, setJsonResponse] = useState([]);
  const [jobQuestions,setJobQuestions] = useState();
  const router = useRouter();
  const { user } = useUser();
  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const InputPrompt = `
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

      const result = await chatSession.sendMessage(InputPrompt);
      const MockJsonResp = result.response.text();
      const questions = JSON.parse(MockJsonResp);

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

      setJsonResponse(JSON.stringify(questions));
      const resp = await db
        .insert(MockInterview)
        .values({
          mockId: uuidv4(),
          jsonMockResp: JSON.stringify(questions),
          interviewRound: interviewRound,
          jobPosition: jobPosition,
          jobDesc: jobDesc,
          jobExperience: jobExperience,
          createdBy: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format("DD-MM-yyyy"),
        })
        .returning({ mockId: MockInterview.mockId });

      if (resp) {
        setOpenDailog(false);
        router.push("/dashboard/interview/" + resp[0]?.mockId);
      }
    } catch (error) {
      console.error("Failed to generate interview:", error);
      toast.error(error.message || "Failed to generate interview.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div>
      <div
        className="p-10 border rounded-lg bg-secondary
        hover:scale-105 hover:shadow-md cursor-pointer
         transition-all border-dashed"
        onClick={() => setOpenDailog(true)}
      >
        <h2 className="text-lg text-center">+ Add New</h2>
      </div>
      <Dialog open={openDailog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Tell us more about your job interviwing
            </DialogTitle>
            <DialogDescription>
              <form onSubmit={onSubmit}>
                <div>
                  <h2>
                    Add Details about yout job position/role, Job description
                    and years of experience
                  </h2>

                  <div className="mt-7 my-3">
                    <label>Interview Round</label>
                    <Select
                      required
                      onValueChange={(value) => setInterviewRound(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Interview Round" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hr round">HR Round</SelectItem>
                        <SelectItem value="technical round">
                          Technical Round
                        </SelectItem>
                        <SelectItem value="telephonic round">
                          Telephonic Round
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="mt-7 my-3">
                    <label>Job Role/Job Position</label>
                    <Input
                      placeholder="Ex. Full Stack Developer"
                      required
                      onChange={(event) => setJobPosition(event.target.value)}
                    />
                  </div>
                  <div className=" my-3">
                    <label>Job Description/ Tech Stack (In Short)</label>
                    <Textarea
                      placeholder="Ex. React, Angular, NodeJs, MySql etc"
                      required
                      onChange={(event) => setJobDesc(event.target.value)}
                    />
                  </div>
                  <div className=" my-3">
                    <label>Years of experience</label>
                    <Input
                      placeholder="Ex.5"
                      type="number"
                      max="100"
                      required
                      onChange={(event) => setJobExperience(event.target.value)}
                    />
                  </div>
                  <div className=" my-3">
                    <label> Number of Question You Want Between 1-10 </label>
                    <Input
                      placeholder="Ex.5"
                      type="number"
                      min="1"
                      max="10"
                      required
                      onChange={(event) => setJobQuestions(event.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-5 justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpenDailog(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <LoaderCircle className="animate-spin" /> Generating
                        from AI
                      </>
                    ) : (
                      "Start Interview"
                    )}
                  </Button>
                </div>
              </form>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;