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
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const startingRef = useRef(false);
  const stoppingRef = useRef(false);
  const activeQuestionIndexRef = useRef(activeQuestionIndex);
  activeQuestionIndexRef.current = activeQuestionIndex;

  useEffect(() => {
    setUserAnswer("");
    if (recorderRef.current?.state === "recording") {
      stoppingRef.current = true;
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }, [activeQuestionIndex]);

  useEffect(() => {
    return () => {
      const recorder = recorderRef.current;
      if (recorder?.state === "recording") {
        recorder.onstop = null;
        recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const TranscribeRecording = async (audioBlob, questionIndex) => {
    setLoading(true);
    setProcessingMessage("Transcribing your recording...");

    try {
      const formData = new FormData();
      const extension = audioBlob.type.includes("mp4")
        ? "mp4"
        : audioBlob.type.includes("ogg")
          ? "ogg"
          : "webm";
      formData.append(
        "file",
        audioBlob,
        `answer.${extension}`
      );

      const transcriptionResponse = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const transcriptionData = await transcriptionResponse.json();
      if (!transcriptionResponse.ok) {
        throw new Error(transcriptionData.error || "Transcription failed.");
      }

      if (questionIndex === activeQuestionIndexRef.current) {
        setUserAnswer(transcriptionData.text);
      }
      toast.success("Recording transcribed. Review your answer before saving.");
    } catch (error) {
      console.error("Error transcribing answer:", error);
      toast.error("Failed to transcribe answer: " + error.message);
    } finally {
      setLoading(false);
      setProcessingMessage("");
    }
  };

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

  const StartStopRecording = async () => {
    const activeRecorder = recorderRef.current;
    if (activeRecorder?.state === "recording") {
      stoppingRef.current = true;
      activeRecorder.stop();
      setIsRecording(false);
      return;
    }

    if (startingRef.current || stoppingRef.current) {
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
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error(
          "Audio recording is not supported in this browser. Try a current version of Chrome or Edge."
        );
      }

      setUserAnswer("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (questionIndex !== activeQuestionIndexRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onerror = (event) => {
        toast.error(event.error?.message || "The microphone recording failed.");
      };
      recorder.onstop = () => {
        stoppingRef.current = false;
        setIsRecording(false);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (recorderRef.current === recorder) {
          recorderRef.current = null;
        }

        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        chunksRef.current = [];

        if (!audioBlob.size) {
          toast.error("No audio was captured. Check your microphone and try again.");
          return;
        }

        TranscribeRecording(audioBlob, questionIndex);
      };
      recorder.start();
      setIsRecording(true);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      recorderRef.current = null;
      toast.error(error.message || "Could not start microphone recording.");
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

      {userAnswer && (
        <div className="mt-4 w-full max-w-md space-y-3">
          <label htmlFor="answer-transcript" className="text-sm font-medium">
            Transcript (review or correct it before saving)
          </label>
          <Textarea
            id="answer-transcript"
            value={userAnswer}
            onChange={(event) => setUserAnswer(event.target.value)}
            disabled={loading}
          />
          <Button
            type="button"
            onClick={SaveAnswer}
            disabled={loading || !userAnswer.trim()}
          >
            Save Answer & Get Feedback
          </Button>
        </div>
      )}
      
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

