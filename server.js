// server.js (ES module version — works with "type": "module" in package.json)
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
app.use(express.json());

// fix for __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// serve static files from public/
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// /generate - proxy to OpenAI Chat Completions
app.post("/generate", async (req, res) => {
  try {
    const { messages } = req.body;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages,
        max_tokens: 900,
        temperature: 0.85,
      }),
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("generate error:", err);
    res.status(500).json({ error: err.message });
  }
});

// /image - proxy to OpenAI Images
app.post("/image", async (req, res) => {
  try {
    const { prompt } = req.body;
    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "dall-e-3",
        prompt,
        size: "512x512",
        n: 1
      }),
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("image error:", err);
    res.status(500).json({ error: err.message });
  }
});

// start server (works on Render & locally)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
