"use client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Mic, StopCircle } from "lucide-react";
import { toast } from "sonner";
import { chatSession } from "@/utils/GroqAIModal";
import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import moment from "moment";

function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
}) {
  const [userAnswer, setUserAnswer] = useState("");
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [processingMessage, setProcessingMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const startingRef = useRef(false);
  const recognitionRef = useRef(null);
  const latestTranscriptRef = useRef("");
  const recognitionErrorRef = useRef(null);
  const activeQuestionIndexRef = useRef(activeQuestionIndex);
  activeQuestionIndexRef.current = activeQuestionIndex;

  useEffect(() => {
    setUserAnswer("");
    latestTranscriptRef.current = "";
    recognitionErrorRef.current = null;
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onend = null;
      recognition.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
  }, [activeQuestionIndex]);

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;
      if (recognition) {
        recognition.onend = null;
        recognition.stop();
      }
    };
  }, []);

  const SaveAnswer = async () => {
    const question = mockInterviewQuestion?.[activeQuestionIndex];
    const answer = userAnswer.trim();
    if (!answer || !question) {
      toast.error("Transcribe or enter an answer before saving.");
      return;
    }

    setLoading(true);
    setProcessingMessage("Generating feedback and saving your answer...");
    try {
      const feedbackPrompt =
        "Question: " +
        question?.question +
        ", User Answer: " +
        answer +
        ". Based only on this question and answer, please provide: " +
        "1) A numeric rating out of 5 for the answer. " +
        "2) Feedback highlighting specific areas for improvement, if any, in 3 to 5 concise lines. " +
        "Return ONLY a valid JSON object with two fields: 'rating' (number) and 'feedback' (string).";

      const result = await chatSession.sendMessage(feedbackPrompt);
      const feedback = JSON.parse(result.response.text());
      if (
        typeof feedback?.rating !== "number" ||
        typeof feedback?.feedback !== "string"
      ) {
        throw new Error("Groq returned feedback in an invalid format.");
      }

      await db.insert(UserAnswer).values({
        mockIdRef: interviewData?.mockId,
        question: question?.question,
        correctAns: question?.answer,
        userAns: answer,
        feedback: feedback.feedback,
        rating: String(feedback.rating),
        userEmail: user?.primaryEmailAddress?.emailAddress,
        createdAt: moment().format("DD-MM-yyyy"),
      });

      toast.success("User Answer recorded successfully");
      setUserAnswer("");
    } catch (error) {
      console.error("Error recording answer:", error);
      toast.error("Failed to record answer: " + error.message);
    } finally {
      setLoading(false);
      setProcessingMessage("");
    }
  };

  const StartStopRecording = () => {
    const recognition = recognitionRef.current;
    if (isRecording && recognition) {
      recognition.stop();
      return;
    }

    if (startingRef.current) {
      return;
    }

    const questionIndex = activeQuestionIndex;
    const question = mockInterviewQuestion?.[questionIndex];
    if (!question) {
      toast.error("Wait for the interview question to load before recording.");
      return;
    }

    startingRef.current = true;
    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        throw new Error(
          "Built-in speech recognition is not available in this browser. Try Chrome or type your answer below."
        );
      }

      setUserAnswer("");
      latestTranscriptRef.current = "";
      recognitionErrorRef.current = null;
      const speechRecognition = new SpeechRecognition();
      speechRecognition.continuous = true;
      speechRecognition.interimResults = true;
      speechRecognition.lang = "en-US";
      speechRecognition.onresult = (event) => {
        if (questionIndex !== activeQuestionIndexRef.current) {
          return;
        }

        const finalTranscript = [];
        const interimTranscript = [];
        for (let index = 0; index < event.results.length; index += 1) {
          const result = event.results[index];
          const transcript = result[0]?.transcript?.trim();
          if (!transcript) {
            continue;
          }
          if (result.isFinal) {
            finalTranscript.push(transcript);
          } else {
            interimTranscript.push(transcript);
          }
        }

        const transcript = [...finalTranscript, ...interimTranscript].join(" ");
        latestTranscriptRef.current = transcript;
        setUserAnswer(transcript);
      };
      speechRecognition.onerror = (event) => {
        recognitionErrorRef.current = event.error;
        const messages = {
          "audio-capture": "No microphone was found. Check your microphone connection.",
          "not-allowed": "Microphone access was blocked. Allow microphone access in your browser.",
          "service-not-allowed": "The browser speech recognition service is unavailable.",
          "no-speech": "No speech was detected. Try speaking closer to the microphone.",
          network: "The browser speech recognition service could not be reached.",
        };
        if (event.error !== "aborted") {
          toast.error(
            messages[event.error] || `Speech recognition failed: ${event.error}.`
          );
        }
      };
      speechRecognition.onend = () => {
        if (recognitionRef.current === speechRecognition) {
          recognitionRef.current = null;
        }
        if (
          questionIndex === activeQuestionIndexRef.current &&
          !latestTranscriptRef.current &&
          !recognitionErrorRef.current
        ) {
          toast.error(
            "No speech was transcribed. Check your selected microphone and try speaking again."
          );
        }
        setIsRecording(false);
      };
      recognitionRef.current = speechRecognition;
      speechRecognition.start();
      setIsRecording(true);
    } catch (error) {
      toast.error(error.message || "Could not start microphone recording.");
      recognitionRef.current = null;
      setIsRecording(false);
    } finally {
      startingRef.current = false;
    }
  };

  return (
    <section
      aria-label="Record and review your answer"
      className="flex flex-col items-center gap-5"
    >
      <div className="w-full max-w-[560px] rounded-3xl border bg-white p-3 shadow-sm sm:p-4">
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-950">
        <Webcam
          audio={false}
          mirrored={true}
          className="h-full w-full object-cover"
          style={{
            height: "100%",
            width: "100%",
          }}
        />
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-full bg-slate-950/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
            <span
              className={`h-2 w-2 rounded-full ${
                isRecording ? "animate-pulse bg-rose-400" : "bg-emerald-400"
              }`}
            />
            {isRecording ? "Listening" : "Camera preview"}
          </div>
        </div>
      </div>

      <div className="w-full max-w-[560px] rounded-3xl border bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite">
            <p className="text-sm font-semibold text-slate-950">
              {isRecording
                ? "Listening to your answer"
                : userAnswer
                  ? "Transcript ready to review"
                  : "Your answer"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isRecording
                ? "Speak naturally, then stop when you’re finished."
                : "Speak your answer or type it below. Review the transcript before saving."}
            </p>
          </div>
          <Button
            type="button"
            variant={isRecording ? "destructive" : "outline"}
            className="gap-2"
            disabled={loading || !mockInterviewQuestion?.[activeQuestionIndex]}
            onClick={StartStopRecording}
            aria-pressed={isRecording}
          >
            {isRecording ? (
              <>
                <StopCircle className="h-4 w-4" aria-hidden="true" />
                Stop listening
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" />
                {userAnswer ? "Record again" : "Record answer"}
              </>
            )}
          </Button>
        </div>

        <label
          htmlFor="answer-transcript"
          className="mt-5 block text-sm font-medium text-slate-800"
        >
          Transcript
        </label>
        <Textarea
          id="answer-transcript"
          value={userAnswer}
          onChange={(event) => setUserAnswer(event.target.value)}
          placeholder="Your spoken answer will appear here. You can also type or edit it."
          disabled={loading || isRecording}
          className="mt-2 min-h-36 resize-y rounded-xl bg-background"
        />
        <div className="mt-4 flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">
            Your transcript is reviewed before it is saved.
          </p>
          <Button
            type="button"
            onClick={SaveAnswer}
            disabled={loading || isRecording || !userAnswer.trim()}
            className="shrink-0"
          >
            Save answer &amp; get feedback
          </Button>
        </div>
        {loading && (
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            {processingMessage}
          </p>
        )}
      </div>
    </section>
  );
}
export default RecordAnswerSection;

