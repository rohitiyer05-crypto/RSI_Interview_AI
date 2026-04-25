'use server';

import { db } from "@/app/components/firebase/admin";

type SaveInterviewParams = {
  userId: string;
  questions?: any;
  answers?: any;
  score?: number;
};

export async function saveInterview(params: SaveInterviewParams) {
  try {
    const { userId, questions = [], answers = [], score = 0 } = params;

    const docRef = await db.collection('interviews').add({
      userId,
      questions,
      answers,
      score,
      finalized: true,
      createdAt: new Date().toISOString(),
    });

    console.log("✅ Interview saved:", docRef.id);

    return {
      success: true,
      id: docRef.id,
    };
  } catch (error) {
    console.error("❌ Error saving interview:", error);
    return {
      success: false,
    };
  }
}