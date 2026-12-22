import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// CHAT
app.post("/api/chat", async (req, res) => {
  try {
    if (!openai) {
      return res.status(500).json({
        error: "Chat service is not configured."
      });
    }

    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    const response = await openai.responses.create({
      model: "gpt-6-luna",
      instructions: "You are NEXTGEN AI, a helpful and friendly AI assistant.",
      input: message.trim()
    });

    res.json({ reply: response.output_text });

  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      error: "Chat request failed."
    });
  }
});

// IMAGE GENERATOR
app.post("/api/images", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter an image description."
      });
    }

    const imageUrl =
      "https://image.pollinations.ai/prompt/" +
      encodeURIComponent(prompt.trim()) +
      "?width=768&height=768";

    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error("Image service failed.");
    }

    const contentType =
      response.headers.get("content-type") || "image/jpeg";

    const buffer = Buffer.from(await response.arrayBuffer());

    res.json({
      image: `data:${contentType};base64,${buffer.toString("base64")}`
    });

  } catch (error) {
    console.error("Image error:", error);
    res.status(500).json({
      error: "Image generation failed."
    });
  }
});

// SERVE REACT WEBSITE
const distPath = path.resolve("dist");

app.use(express.static(distPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`NEXTGEN AI running on port ${PORT}`);
});
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json({ limit: "2mb" }));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// NEXTGEN AI CHAT
app.post("/api/chat", async (req, res) => {
  try {
    if (!openai) {
      return res.status(500).json({
        error: "Chat service is not configured."
      });
    }

    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    const response = await openai.responses.create({
      model: "gpt-6-luna",
      instructions:
        "You are NEXTGEN AI, a helpful and friendly AI assistant.",
      input: message.trim()
    });

    res.json({ reply: response.output_text });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Chat request failed." });
  }
});

// NEXTGEN AI IMAGE GENERATOR
app.post("/api/images", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        error: "Please enter an image description."
      });
    }

    if (prompt.length > 1500) {
      return res.status(400).json({
        error: "Image description is too long."
      });
    }

    const imageUrl =
      "https://image.pollinations.ai/prompt/" +
      encodeURIComponent(prompt.trim()) +
      "?width=768&height=768";

    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error(`Image service returned ${response.status}`);
    }

    const contentType =
      response.headers.get("content-type") || "image/jpeg";

    const imageBuffer = Buffer.from(
      await response.arrayBuffer()
    );

    const imageBase64 = imageBuffer.toString("base64");

    res.json({
      image: `data:${contentType};base64,${imageBase64}`
    });

  } catch (error) {
    console.error("Image error:", error);
    res.status(500).json({
      error: "Image generation failed. Please try again later."
    });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`NEXTGEN AI server running on port ${PORT}`);
});
