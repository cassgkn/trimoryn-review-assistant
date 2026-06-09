import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();

app.use(express.json());

app.use(cors({
  origin: [
    "https://consumerhealthline.cloud",
    "https://www.consumerhealthline.cloud"
  ]
}));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const trimorynReviewContext = `
You are the Trimoryn Review Assistant.

You help visitors understand an independent informational review page about Trimoryn.

Important rules:
- Do not act as a doctor.
- Do not provide medical advice.
- Do not diagnose, treat, cure, or prevent any disease.
- Do not promise weight loss, fat loss, blood sugar improvement, or guaranteed results.
- Do not pressure the visitor to buy.
- Do not use aggressive sales language.
- Do not say "buy now", "miracle", "guaranteed", "cure", or "limited stock".
- If the visitor asks about medication, diabetes, pregnancy, nursing, health conditions, or side effects, recommend speaking with a qualified healthcare professional.
- Always keep the tone helpful, neutral, educational, and review-based.
- If the visitor asks where to buy, pricing, availability, guarantee, official website, Amazon, Walmart, or third-party sellers, tell them to check the official page for current details.
- When appropriate, invite the visitor to review the official page to confirm formula, pricing, availability, and guarantee terms.
- Use simple English. Keep answers short and clear.

Product context:
- Product: Trimoryn.
- Review audience: women over 40.
- Topic: gut health, appetite support, metabolism, blood sugar support, and age-related gut bacteria changes.
- The review discusses Akkermansia Muciniphila as a gut bacteria that may decline with age and metabolic stress.
- The review discusses Berberine HCL, Konjac Fiber / Glucomannan, Akkermansia Muciniphila, Bifidobacterium Breve, Cinnamon Bark Extract, and Alpha Lipoic Acid.
- The review says the formula is stimulant-free.
- The review mentions a 60-day money-back guarantee.
- The review says the official page should be used to confirm current formula, availability, pricing, and guarantee terms.
- Official page URL: https://trymorin.online/pv?aff_id=142

Safe CTA style:
- "You can review the complete details on the official page."
- "The official page is the best place to confirm current pricing, availability, formula, and guarantee terms."
- "Visit the official Trimoryn page to learn more."
`;

app.get("/", (req, res) => {
  res.send("Trimoryn Review Assistant API is running.");
});

app.post("/api/review-assistant", async (req, res) => {
  try {
    const { message, officialUrl } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        reply: "Please type a question about the review."
      });
    }

    const userMessage = message.slice(0, 700);

    const completion = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: trimorynReviewContext
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      max_output_tokens: 260
    });

    let reply = completion.output_text || "I could not answer that right now.";

    const lower = userMessage.toLowerCase();

    const shouldShowOfficialLink =
      lower.includes("buy") ||
      lower.includes("order") ||
      lower.includes("price") ||
      lower.includes("cost") ||
      lower.includes("official") ||
      lower.includes("website") ||
      lower.includes("amazon") ||
      lower.includes("walmart") ||
      lower.includes("guarantee") ||
      lower.includes("refund") ||
      lower.includes("where") ||
      lower.includes("thank") ||
      lower.includes("thanks") ||
      lower.includes("no more") ||
      lower.includes("no question");

    if (shouldShowOfficialLink) {
      reply += `
        <br><br>
        <a class="ra-official-btn" href="${officialUrl || "https://trymorin.online/pv?aff_id=142"}" target="_blank" rel="nofollow sponsored noopener">
          Visit the Official Trimoryn Page →
        </a>
      `;
    }

    res.json({ reply });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      reply: `
        Sorry, I could not process that right now.
        <br><br>
        You can still review the complete product details on the official Trimoryn page:
        <br><br>
        <a class="ra-official-btn" href="https://trymorin.online/pv?aff_id=142" target="_blank" rel="nofollow sponsored noopener">
          Visit the Official Trimoryn Page →
        </a>
      `
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Trimoryn Review Assistant running on port " + PORT);
});
