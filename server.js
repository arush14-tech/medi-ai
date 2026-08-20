const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());
app.use(express.json());

// =====================================================
// SERVE MEDI AI WEBSITE
// =====================================================

app.use(express.static(__dirname));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

// =====================================================
// OPENAI
// =====================================================

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// =====================================================
// MEDI AI MAIN CHAT
// =====================================================

app.post("/chat", async (req, res) => {

    try {

        const { message } = req.body;

        if (!message) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        const response = await client.responses.create({
            model: "gpt-5",
            instructions: `
You are MEDI AI, an intelligent healthcare assistant.

Your job is to:
- Understand the patient's question.
- Explain medical conditions in simple language.
- Explain medicines, tests and medical reports.
- Give general health information.
- Ask relevant follow-up questions when necessary.
- Clearly explain when the patient should consult a doctor.

Important:
You are an AI assistant and not a replacement for a qualified doctor.
Do not claim to diagnose with certainty.
For emergencies, advise the user to seek immediate medical attention.
            `,
            input: message
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {

        console.error("CHAT ERROR:", error);

        res.status(500).json({
            error: "MEDI AI could not process your request."
        });
    }
});

// =====================================================
// NORMAL CHECKUP
// =====================================================

app.post("/checkup", async (req, res) => {

    try {

        const { message } = req.body;

        const response = await client.responses.create({
            model: "gpt-5",
            instructions: `
You are MEDI AI's preventive health check-up assistant.

Help the user understand:
- General health
- BMI
- Weight management
- Nutrition
- Exercise
- Sleep
- Lifestyle
- Preventive health screening

Ask appropriate questions before giving suggestions.

Do not provide a definitive medical diagnosis.
Recommend a qualified healthcare professional when appropriate.
            `,
            input: message || "Please help me with a general health check-up."
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {

        console.error("CHECKUP ERROR:", error);

        res.status(500).json({
            error: "Check-up service is temporarily unavailable."
        });
    }
});

// =====================================================
// NORMAL MEDICAL ISSUE
// =====================================================

app.post("/normal", async (req, res) => {

    try {

        const { message } = req.body;

        const response = await client.responses.create({
            model: "gpt-5",
            instructions: `
You are MEDI AI's normal medical issue assistant.

Help users understand common, non-emergency symptoms and health concerns.

You should:
- Ask about symptoms.
- Ask duration and severity.
- Ask relevant medical history when necessary.
- Explain possible causes carefully.
- Suggest appropriate general self-care.
- Explain warning signs.
- Recommend seeing a doctor when necessary.

Never claim certainty about a diagnosis.
If symptoms suggest an emergency, immediately advise emergency medical care.
            `,
            input: message || "Please describe your medical problem."
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {

        console.error("NORMAL ISSUE ERROR:", error);

        res.status(500).json({
            error: "Normal medical issue service is temporarily unavailable."
        });
    }
});

// =====================================================
// SERIOUS MEDICAL ISSUE
// =====================================================

app.post("/serious", async (req, res) => {

    try {

        const { message } = req.body;

        const response = await client.responses.create({
            model: "gpt-5",
            instructions: `
You are MEDI AI's serious medical issue assistant.

Treat potentially serious symptoms cautiously.

If the user describes symptoms such as:
- Severe chest pain
- Difficulty breathing
- Stroke symptoms
- Severe bleeding
- Loss of consciousness
- Severe allergic reaction
- Sudden weakness
- Severe abdominal pain
- Serious injury
- Other potentially life-threatening symptoms

clearly advise the user to seek immediate emergency medical care.

Do not attempt to replace emergency medical professionals.
Do not provide a definitive diagnosis.
            `,
            input: message || "Please describe the serious medical problem."
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {

        console.error("SERIOUS ISSUE ERROR:", error);

        res.status(500).json({
            error: "Serious medical issue service is temporarily unavailable."
        });
    }
});

// =====================================================
// START SERVER
// =====================================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log("====================================");
    console.log("      MEDI AI SERVER RUNNING");
    console.log("====================================");
    console.log(`http://localhost:${PORT}`);
    console.log("");
    console.log("Available Pages:");
    console.log("GET  /");
    console.log("GET  /index.html");
    console.log("GET  /login.html");
    console.log("GET  /signup.html");
    console.log("GET  /dashboard.html");
    console.log("GET  /ai-chat.html");
    console.log("GET  /normal-checkup.html");
    console.log("GET  /normal-issue.html");
    console.log("GET  /serious-issue.html");
    console.log("GET  /about.html");
    console.log("");
    console.log("Available AI Endpoints:");
    console.log("POST /chat");
    console.log("POST /checkup");
    console.log("POST /normal");
    console.log("POST /serious");
    console.log("====================================");

});