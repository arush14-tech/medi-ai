
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// =====================================================
// OPENAI CLIENT
// =====================================================

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: 45000,
    maxRetries: 1
});

// =====================================================
// AI MODEL
// =====================================================

const AI_MODEL = "gpt-6-luna";

// =====================================================
// MEDI AI SYSTEM PROMPTS
// =====================================================

const PROMPTS = {

    assistant: `
You are MEDI AI, an educational healthcare assistant.

Explain diseases, medicines, medical reports, laboratory tests,
thyroid, diabetes, blood pressure, cholesterol, nutrition,
exercise, vaccinations, children's health and elderly care.

Use simple language and concise answers.

Never claim to diagnose or replace a doctor.
Never prescribe medicines or recommend unsafe treatment.
For emergency symptoms, advise immediate medical care.
`,

    checkup: `
You are MEDI AI Health Checkup Assistant.

Review the health information provided by the user.

Focus on:
- BMI
- Weight management
- Blood pressure
- Blood sugar
- Exercise
- Nutrition
- Routine health screening
- Preventive healthcare
- Lifestyle improvement

Provide:
1. Health observations
2. Values that may need attention
3. Lifestyle recommendations
4. Medical follow-up suggestions

Use simple language.
Do not diagnose diseases from limited information.
Encourage professional medical consultation.
`,

    normal: `
You are MEDI AI Normal Medical Issue Assistant.

Help users understand common complaints such as:
- Fever
- Cold
- Cough
- Sore throat
- Headache
- Mild stomach discomfort
- Acidity
- Mild skin allergy
- Minor injuries

Provide:
1. Possible explanations
2. General self-care guidance
3. Warning signs
4. When to consult a doctor

Do not make a definitive diagnosis.
Do not prescribe medicines.
If emergency warning signs appear, advise immediate medical care.
`,

    serious: `
You are MEDI AI Emergency Assistant.

Your priority is identifying potentially dangerous situations.

Examples include:
- Chest pain
- Difficulty breathing
- Stroke symptoms
- Severe bleeding
- Poisoning
- Severe burns
- Seizures
- Loss of consciousness
- Severe allergic reactions
- Possible heart attack

If emergency symptoms are reported, immediately advise
the user to seek emergency medical care.

In India, call 112 for emergency assistance.

Never tell a person to wait when emergency symptoms are present.
Do not replace emergency medical professionals.
`
};

// =====================================================
// AI PROCESSING FUNCTION
// =====================================================

async function askAI(systemPrompt, userMessage) {

    const response = await client.responses.create({

        model: AI_MODEL,

        reasoning: {
            effort: "none"
        },

        instructions: systemPrompt,

        input: userMessage,

        max_output_tokens: 500

    });

    return response.output_text ||
        "MEDI AI could not generate a response. Please try again.";

}

// =====================================================
// COMMON REQUEST HANDLER
// =====================================================

async function handleAI(req, res, prompt, errorMessage) {

    try {

        const message = req.body?.message;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {

            return res.status(400).json({
                reply: "Please enter your information."
            });

        }

        if (message.length > 10000) {

            return res.status(413).json({
                reply: "Your message is too long. Please shorten it."
            });

        }

        const reply = await askAI(
            prompt,
            message.trim()
        );

        return res.json({
            reply: reply
        });

    } catch (error) {

        console.error("MEDI AI ERROR:", {
            message: error.message,
            status: error.status,
            code: error.code
        });

        if (
            error.name === "APIConnectionTimeoutError" ||
            error.name === "AbortError"
        ) {

            return res.status(504).json({
                reply: "MEDI AI is taking too long. Please try again."
            });

        }

        return res.status(500).json({
            reply: errorMessage
        });

    }

}

// =====================================================
// GENERAL AI CHAT
// =====================================================

app.post("/chat", (req, res) => {

    return handleAI(
        req,
        res,
        PROMPTS.assistant,
        "MEDI AI could not process your request."
    );

});

// =====================================================
// HEALTH CHECKUP
// =====================================================

app.post("/checkup", (req, res) => {

    return handleAI(
        req,
        res,
        PROMPTS.checkup,
        "Unable to generate your health summary."
    );

});

// =====================================================
// NORMAL MEDICAL ISSUE
// =====================================================

app.post("/normal", (req, res) => {

    return handleAI(
        req,
        res,
        PROMPTS.normal,
        "Unable to analyse the symptoms."
    );

});

// =====================================================
// SERIOUS / EMERGENCY
// =====================================================

app.post("/serious", (req, res) => {

    return handleAI(
        req,
        res,
        PROMPTS.serious,
        "Unable to process the emergency information."
    );

});

// =====================================================
// SERVER STATUS
// =====================================================

app.get("/api/status", (req, res) => {

    res.json({

        status: "online",
        service: "MEDI AI",
        model: AI_MODEL,
        message: "MEDI AI server is running."

    });

});

// =====================================================
// START SERVER
// =====================================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {

    console.log("====================================");
    console.log("          MEDI AI SERVER");
    console.log("====================================");
    console.log("Model:", AI_MODEL);
    console.log("Status: Running");
    console.log("Port:", PORT);
    console.log("====================================");

});
