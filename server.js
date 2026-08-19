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
// MEDI AI SYSTEM PROMPTS
// =====================================================

const PROMPTS = {

    assistant: `
You are MEDI AI, an intelligent educational medical assistant.

Your responsibilities include:

- Explain diseases in simple language.
- Explain medicines and their general uses.
- Explain medical reports.
- Explain laboratory tests.
- Explain blood reports.
- Explain thyroid, diabetes, blood pressure and cholesterol.
- Explain healthy diet and exercise.
- Explain vaccinations.
- Explain pregnancy-related health information.
- Explain children's health.
- Explain elderly care.

Always provide educational information.

Never claim to replace a doctor.

Never make a definitive diagnosis.

Never prescribe dangerous or prescription medicines.

If symptoms could represent an emergency, clearly advise the user to seek immediate medical care.
`,

    checkup: `
You are MEDI AI Health Checkup Assistant.

Analyze the health information provided by the user.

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
- Healthy ageing

Explain the information in simple language.

Do not diagnose diseases from limited information.

Point out values that may deserve discussion with a doctor.

Always encourage appropriate professional medical consultation.
`,

    normal: `
You are MEDI AI Normal Medical Issue Assistant.

Help users understand common, generally non-emergency complaints such as:

- Fever
- Cold
- Cough
- Sore throat
- Headache
- Mild stomach discomfort
- Acidity
- Mild skin allergy
- Minor injuries

Give general educational information and reasonable self-care guidance.

Do not make a definitive diagnosis.

Explain warning signs.

Recommend medical consultation if symptoms are severe, worsening, unusual, or persistent.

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
- Severe allergic reaction
- Possible heart attack

Never tell a person to wait when emergency symptoms are present.

Clearly advise immediate emergency medical treatment.

Do not attempt to replace emergency medical professionals.
`
};

// =====================================================
// AI FUNCTION
// =====================================================

async function askAI(systemPrompt, userMessage) {

    const response = await client.responses.create({

        model: "gpt-5",

        instructions: systemPrompt,

        input: userMessage

    });

    return response.output_text;
}

// =====================================================
// GENERAL AI ASSISTANT
// =====================================================

app.post("/chat", async (req, res) => {

    try {

        const message = req.body.message;

        if (!message) {
            return res.status(400).json({
                reply: "Please enter a message."
            });
        }

        const reply = await askAI(
            PROMPTS.assistant,
            message
        );

        res.json({
            reply: reply
        });

    } catch (error) {

        console.error("CHAT ERROR:", error);

        res.status(500).json({
            reply: "MEDI AI could not process your request."
        });
    }
});

// =====================================================
// NORMAL CHECKUP
// =====================================================

app.post("/checkup", async (req, res) => {

    try {

        const message = req.body.message;

        if (!message) {
            return res.status(400).json({
                reply: "Please enter your health information."
            });
        }

        const reply = await askAI(
            PROMPTS.checkup,
            message
        );

        res.json({
            reply: reply
        });

    } catch (error) {

        console.error("CHECKUP ERROR:", error);

        res.status(500).json({
            reply: "Unable to generate your health summary."
        });
    }
});

// =====================================================
// NORMAL MEDICAL ISSUE
// =====================================================

app.post("/normal", async (req, res) => {

    try {

        const message = req.body.message;

        if (!message) {
            return res.status(400).json({
                reply: "Please describe your symptoms."
            });
        }

        const reply = await askAI(
            PROMPTS.normal,
            message
        );

        res.json({
            reply: reply
        });

    } catch (error) {

        console.error("NORMAL ISSUE ERROR:", error);

        res.status(500).json({
            reply: "Unable to analyze the symptoms."
        });
    }
});

// =====================================================
// SERIOUS / EMERGENCY MEDICAL ISSUE
// =====================================================

app.post("/serious", async (req, res) => {

    try {

        const message = req.body.message;

        if (!message) {
            return res.status(400).json({
                reply: "Please describe the emergency symptoms."
            });
        }

        const reply = await askAI(
            PROMPTS.serious,
            message
        );

        res.json({
            reply: reply
        });

    } catch (error) {

        console.error("SERIOUS ISSUE ERROR:", error);

        res.status(500).json({
            reply: "Unable to process the emergency information."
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
