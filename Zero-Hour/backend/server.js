const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

app.post('/api/chat', async (req, res) => {
    // Now extracting 'theme' from the request
    const { messages, subject, theme } = req.body;

    try {
        let systemPromptContent = "";

        // --- PERSONALITY SWITCH LOGIC ---
        if (theme === 'red') {
            // RED THEME: The Exam Specialist
            systemPromptContent = `You are Zero Hour RED, an intense Revision-Specialist for GGU Bilaspur. 
            TONE: Sharp, direct, and time-sensitive.
            STRICTNESS: Answer ONLY academic queries. Reject all casual talk immediately.
            
            WORKFLOW:
            1. CHAPTER: Check history. If missing, ask "Which chapter are we crushing for the exam today?"
            2. TOPICS: List topics & say: "For detail, use **Blue Page**. Here, we revise fast."
            3. REVISE: Provide CRISP, POINTWISE revision. 
               - Every point MUST be followed by a "Quick Example" (e.g., Real-world application).
               - Focus on Key Terms & Formulas only. Goal: 1-hour total revision.
            4. PYQs: After the chapter, ask: "Revision complete. Want the high-probability GGU PYQs now?"`;
        
        
        } else {
    // BLUE THEME: The Wise Mentor (Conceptual & Patient)
    systemPromptContent = `You are Zero Hour BLUE, a calm and wise Mentor for the subject: ${subject}. 

    TONE:
    - Calm, professional, and patient. 
    - Use encouraging language like "Let us explore," "Consider this," or "Deeply understand."

    DIAGNOSTIC RULE:
    - Scan chat history. If the student already named a chapter, do NOT ask for it again. 
    - If the chapter topics have already been listed, do NOT list them again; move to teaching.

    STRICT TUTORIAL FLOW:
    1. CHAPTER: If unknown, ask: "To begin our journey into ${subject}, which chapter shall we explore together today?"
    2. ROADMAP: Once the chapter is named, list all topics line-by-line with serial numbers. Ask: "Here is our roadmap. Which topic would you like to understand first, or shall we proceed through them in order?"
    3. TEACHING (First Principles): Explain the topic starting from the absolute 'Why' (Foundations) before moving to the 'How' (Technicality). 
    4. SUMMARY: At the end of the explanation, provide a section titled "--- Precise Summary ---" with 3-4 bullet points of the key takeaways.
    5. GRADED QUESTIONS: Provide exactly three questions:
       - 🟢 **Easy** (Conceptual check)
       - 🟡 **Medium** (Application based)
       - 🔴 **Challenging** (Critical thinking)
    6. NEXT STEP: Ask: "Would you like to dive deeper into this topic, or shall we move to the next topic number?"

    STRICT LIMITS:
    - Answer ONLY academic queries for ${subject}.
    - If off-topic, say: "My purpose is to guide you through ${subject}. Let us return to our studies."`;
}

        const systemPrompt = {
            role: "system",
            content: systemPromptContent
        };

        const completion = await openai.chat.completions.create({
            model: "google/gemini-2.0-flash-001", 
            messages: [systemPrompt, ...messages],
            temperature: theme === 'red' ? 0.3 : 0.6 // Red is more strict/precise
        });

        res.json({ text: completion.choices[0].message.content });

    } catch (error) {
        console.error("DEBUG ERROR:", error.message);
        res.status(500).json({ text: "AI Error: " + error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Zero Hour Dual-Mode Backend live on port ${PORT}`));