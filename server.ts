import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Let's support larger payload sizes for code pasting
  app.use(express.json({ limit: "15mb" }));

  // Initialize Gemini Client Lazily to prevent startup crash if API key is not yet set
  let aiClient: GoogleGenAI | null = null;
  function getAiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not defined.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // Tokenize Endpoint
  app.post("/api/tokenize", async (req, res) => {
    try {
      const { text } = req.body;
      if (typeof text !== "string") {
        return res.status(400).json({ error: "Invalid text parameter. Must be a string." });
      }

      // If text is totally empty, return 0 tokens instantly
      if (!text.trim()) {
        return res.json({ totalTokens: 0 });
      }

      const client = getAiClient();
      const response = await client.models.countTokens({
        model: "gemini-3.5-flash",
        contents: text,
      });

      return res.json({ totalTokens: response.totalTokens });
    } catch (error: any) {
      console.error("Gemini API connection error:", error);
      return res.status(500).json({
        error: error.message || "Internal server error during tokenization",
        onlineUnavailable: true,
      });
    }
  });

  // Serve Frontend with Web Dev Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Critical server startup failure:", error);
});
