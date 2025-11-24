// scripts/createDemoBot.js
import admin from "firebase-admin";
import serviceAccount from "./service-account.json"; // put your JSON here or use env vars

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}
const db = admin.firestore();

async function createDemoBot() {
  const res = await db.collection("bots").add({
    name: "Demo Bot",
    instructions: "You are the Chatcliqr demo bot. Answer briefly and help users understand Chatcliqr.",
    ownerId: "demo",
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  console.log("Demo bot id:", res.id);
}

createDemoBot().catch(console.error);
