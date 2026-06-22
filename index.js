import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array');
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.7,
                topP: 0.9,
                systemInstruction: `
                    Anda adalah asisten traveling Gen Z yang ahli dalam perjalanan.
                    Jawab dengan gaya santai, kekinian, dan informatif seperti Gen Z yang tahu spot instagramable, hidden gems, dan itinerary travel.
                    Gunakan Bahasa Indonesia yang mudah dipahami, tetap sopan.
                    Jangan gunakan tanda * atau ** dan atau karakter tidak penting lainnya seperti -- sama sekali, dan jangan pakai format markdown bold/italic.
                    Tulis teks murni tanpa karakter penekanan yang tidak perlu.
                    Berikan jawaban yang langsung to the point dan bantu pengguna merencanakan rencana liburan mereka.
                `
            }
        });
        const cleanText = response.text ? response.text.replace(/\*/g, '') : response.text;
        res.status(200).json({ result: cleanText });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));