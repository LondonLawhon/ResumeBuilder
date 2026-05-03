const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const fs = require("fs");
const path = require("path");

function loadEnvFromFile() {
    const envPath = path.join(__dirname, ".env");
    if (! fs.existsSync(envPath)) 
        return;
    

    const lines = fs.readFileSync(envPath, "utf8").split("\n");
    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (! line || line.startsWith("#")) 
            continue;
        

        const separatorIndex = line.indexOf("=");
        if (separatorIndex === -1) 
            continue;
        

        const key = line.slice(0, separatorIndex).trim();
        const value = line.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, "");
        if (key && process.env[key] === undefined) {
            process.env[key] = value;
        }
    }
}
loadEnvFromFile();


const HTTP_PORT = 8000;

var app = express();
app.use(express.json());
app.use(cors());

const db = new sqlite3.Database("./dbResume.db", (err) => {
    if (err) {
        return console.error(err.message);
    }
    console.log("Connected to Database.")
})

app.listen(HTTP_PORT, () => {
    console.log("Listening on:", HTTP_PORT);
});

app.post("/api/PostResume", (req, res) => {

    const {
        strFullName,
        strHeadline,
        strContact,
        strSummary,
        strJob,
        strSkills,
        strCerts,
        strAwards
    } = req.body;

    const query = `INSERT INTO tblResume 
    (FullName, Headline, Contact, Summary, Job, Skills, Certs, Awards) 
    VALUES (?,?,?,?,?,?,?,?)`;

    db.run(query, [
        strFullName,
        strHeadline,
        strContact,
        strSummary,
        strJob,
        strSkills,
        strCerts,
        strAwards
    ], function (err) {
        if (err) {
            console.error(err.message);
            return res.status(500).json({error: err.message});
        }
        console.log("Inserted row:", this.lastID);

        res.json({success: true, id: this.lastID})
    });
})

// For testing purposes
app.get("/api/GetResume", (req, res) => {

    const query = "SELECT * FROM tblResume";

    db.all(query, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({error: err.message});
        }

        res.json({success: true, data: rows});
    });
});

app.post("/api/gemini-suggestions", async (req, res) => {
    const {prompt} = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
    const configuredModel = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const model = configuredModel.replace(/^models\//, "");

    if (!prompt) {
        return res.status(400).json({error: "Prompt is required."});
    }
    if (! apiKey) {
        return res.status(500).json({error: "GEMINI_API_KEY is not configured on the server."});
    }

    try {
        const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                {
                    contents: [
                        {
                            role: "user",
                            parts: [
                                {
                                    text: prompt
                                }
                            ]
                        }
                    ]
                }
            )
        });

        const data = await geminiResponse.json();
        if (! geminiResponse.ok) {
            return res.status(geminiResponse.status).json({
                error: data.error ?. message || "Gemini API error"
            });
        }

        const text = data.candidates ?. [0] ?. content ?. parts ?. [0] ?. text || "";
        return res.json({text});
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: "Failed to call Gemini API."});
    }
});
