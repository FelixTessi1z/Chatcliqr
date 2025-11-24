import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { openai } from "@/lib/openai";

export async function POST(req: NextRequest) {
  try {
    const { bot_id, text } = await req.json();

    if (!bot_id || !text) {
      return NextResponse.json({ error: "bot_id and text required" }, { status: 400 });
    }

    // Split text into ~500-character chunks
    const chunks = text.match(/[\s\S]{1,500}/g) || [];

    const batch = adminDb.collection("documents").doc();
    const docId = batch.id;

    await batch.set({
      bot_id,
      text,
      created_at: new Date(),
    });

    const embeddingsCollection = adminDb
      .collection("documents")
      .doc(docId)
      .collection("embeddings");

    for (let chunk of chunks) {
      const embeddingRes = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: chunk,
      });

      const embedding = embeddingRes.data[0].embedding;

      await embeddingsCollection.add({
        chunk,
        embedding,
      });
    }

    return NextResponse.json({ message: "Embeddings created", doc_id: docId });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to embed" }, { status: 500 });
  }
}
