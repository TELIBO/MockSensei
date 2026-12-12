"use client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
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
    <div className="flex items-center justify-center flex-col">
      <div className="flex flex-col mt-20 justify-center items-center bg-black rounded-lg p-5">
        <Image
          src={"/webcam.png"}
          width={200}
          height={200}
          alt="webcam"
          className="absolute"
        />
        <Webcam
          mirrored={true}
          style={{
            height: 500,
            width: 500,
            zIndex: 10,
          }}
        />
      </div>

      <div className="mt-4 w-full max-w-md space-y-3">
        <label htmlFor="answer-transcript" className="text-sm font-medium">
          Transcript (review or correct it before saving)
        </label>
        <Textarea
          id="answer-transcript"
          value={userAnswer}
          onChange={(event) => setUserAnswer(event.target.value)}
          placeholder="Your spoken answer will appear here. You can also type it."
          disabled={loading || isRecording}
        />
        <Button
          type="button"
          onClick={SaveAnswer}
          disabled={loading || isRecording || !userAnswer.trim()}
        >
          Save Answer & Get Feedback
        </Button>
      </div>
      
      <Button
        disabled={loading || !mockInterviewQuestion?.[activeQuestionIndex]}
        variant="outline"
        className="my-10"
        onClick={StartStopRecording}
      >
        {isRecording ? (
          <h2 className="text-red-600 animate-pulse flex gap-2 items-center">
            <StopCircle />
            Stop Recording
          </h2>
        ) : (
          <h2 className="text-primary flex gap-2 items-center">
            <Mic /> {userAnswer ? "Record Again" : "Record Answer"}
          </h2>
        )}
      </Button>

      {isRecording && (
        <p className="text-red-600">Recording... Speak your answer, then stop.</p>
      )}
      {loading && <p className="text-blue-600">{processingMessage}</p>}
    </div>
  );
}
export default RecordAnswerSection;

