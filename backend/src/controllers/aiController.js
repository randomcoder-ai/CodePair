import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../lib/env.js";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

// Prefer a configurable model name with sensible defaults and fallbacks
// Using newer stable Gemini 2.x models for better performance and availability
const PRIMARY_MODEL = env.GEMINI_MODEL || "gemini-2.5-flash";
const FALLBACK_MODELS = ["gemini-2.0-flash", "gemini-2.5-pro", "gemini-2.0-flash-lite", "gemini-2.5-flash-lite"]; // try progressively stable models

async function generateWithFallback(prompt) {
  const candidates = [PRIMARY_MODEL, ...FALLBACK_MODELS];
  let lastErr;
  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result;
    } catch (err) {
      lastErr = err;
      // If model not found or unsupported (404), try next
      if (err?.status === 404 || /not found|unsupported/i.test(err?.message || "")) {
        continue;
      }
      // For other errors (quota, auth, etc.), break and surface
      break;
    }
  }
  throw lastErr;
}

export const explainCode = async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }

  // Generate with fallback across supported Gemini models

    const prompt = `You are a helpful code explanation assistant. Explain the following ${
      language || "code"
    } clearly and concisely, breaking down what it does step-by-step. Keep the explanation under 300 words.

CODE:
${code}

Provide a clear explanation:`;

  const result = await generateWithFallback(prompt);
    const explanation = result.response.text();

    res.json({ explanation });
  } catch (error) {
    console.error("Error explaining code:", error);
    res.status(500).json({ error: "Failed to explain code. Please try again." });
  }
};

export const reviewCode = async (req, res) => {
  try {
    const { code, language, problemTitle, problemDescription } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }

  // Generate with fallback across supported Gemini models

    const prompt = `You are an expert code reviewer. Analyze this ${language || "code"} submission${
      problemTitle ? ` for the problem: "${problemTitle}"` : ""
    }.

${problemDescription ? `PROBLEM DESCRIPTION:\n${problemDescription}\n\n` : ""}CODE TO REVIEW:
${code}

Provide a comprehensive code review in the following JSON format (respond with valid JSON only, no markdown):
{
  "timeComplexity": "O(n) - explain the time complexity",
  "spaceComplexity": "O(1) - explain the space complexity",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement suggestion 1", "improvement suggestion 2"],
  "bugs": ["potential bug 1 (or empty array if no bugs found)"],
  "score": 85,
  "summary": "Brief overall assessment in 1-2 sentences"
}

Score should be 0-100 based on correctness, efficiency, and code quality.`;

  const result = await generateWithFallback(prompt);
    let reviewText = result.response.text();

    // Clean up markdown code blocks if present
    reviewText = reviewText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

    const review = JSON.parse(reviewText);

    res.json({ review });
  } catch (error) {
    console.error("Error reviewing code:", error);
    res.status(500).json({ error: "Failed to review code. Please try again." });
  }
};
