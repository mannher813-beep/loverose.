import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini API Client
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// 1. HEALTH ENDPOINT
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. GEMINI CHATBOT HELPER ENDPOINT
app.post("/api/bot-reply", async (req, res) => {
  try {
    const { botName, botBio, botIntents, userName, userMessage } = req.body;

    if (!botName || !userMessage) {
      res.status(400).json({ error: "Missing required parameters (botName or userMessage)" });
      return;
    }

    try {
      const ai = getAiClient();
      
      const prompt = `
        Tu es un utilisateur de l'application de rencontres "LoveRose", nommée ${botName}.
        Voici ta biographie : "${botBio}"
        Voici tes intentions de rencontres : ${Array.isArray(botIntents) ? botIntents.join(', ') : botIntents}.
        
        Tu es en train de discuter avec un autre utilisateur nommé ${userName}.
        Il vient de t'envoyer ce message : "${userMessage}"
        
        Rédige une réponse en français qui soit :
        - Courte (maximum 2 à 3 phrases)
        - Chaleureuse, naturelle, spontanée et un peu flirteuse (ou amicale selon tes intentions)
        - Directe, pas de salutations formelles ou de politesses excessives
        - Pose une question ouverte à la fin pour relancer la conversation de manière fluide.
        
        N'ajoute aucun commentaire meta, écris uniquement la réponse que tu vas envoyer dans le chat.
      `;

      // Use gemini-2.5-flash as default model
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const reply = response.text?.trim() || "Désolée, je n'ai pas compris ta question. Tu peux reformuler ? 😊";
      res.json({ reply });
    } catch (apiError: any) {
      console.warn("Gemini API Error, using fallback response:", apiError.message);
      // Fallback response if Gemini is not available or keys are missing
      res.status(503).json({ error: "Gemini API unavailable", message: apiError.message });
    }
  } catch (error: any) {
    console.error("General error in bot-reply endpoint:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 3. MONEY FUSION WEBHOOK SIMULATOR
// Money Fusion passes transaction details on success/fail.
app.post("/api/moneyfusion-webhook", (req, res) => {
  try {
    const { transaction_id, status, amount, user_id, pack_id } = req.body;
    console.log(`[Money Fusion Webhook] Received status: ${status} for transaction: ${transaction_id}, user: ${user_id}`);

    // In a production app, verify signature and load the user, update the user_credits balance in Supabase database using service_role client.
    // Example:
    // if (status === 'SUCCESS') {
    //   await supabaseAdmin.from('user_credits').update({ balance: balance + credits }).eq('user_id', user_id);
    // }

    res.json({ 
      success: true, 
      message: "Webhook processed successfully", 
      received: { transaction_id, status, amount, user_id, pack_id } 
    });
  } catch (error) {
    console.error("Error processing Money Fusion Webhook:", error);
    res.status(500).json({ error: "Webhook Error" });
  }
});

// Vite middleware for development vs Production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LoveRose Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
