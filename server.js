const express = require('express');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');
const { OpenAI } = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// OpenAI Initialization
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, './'), { extensions: ['html'] }));

// Database Setup
const db = new sqlite3.Database('./database/ydhya.db', (err) => {
    if (err) console.error(err.message);
    console.log('Connected to the Ydhya SQLite database.');
});

// Create tables if they don't exist
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
});

// Signup Route
app.post('/api/signup', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required' });

    try {
        db.get('SELECT email FROM users WHERE email = ?', [email], async (err, row) => {
            if (row) return res.status(400).json({ error: 'Email already registered' });

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword], function (err) {
                if (err) return res.status(500).json({ error: 'Failed to create account' });
                res.status(201).json({ id: this.lastID, name, email });
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Login Route
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (!user) return res.status(400).json({ error: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

        const { password: _, ...userData } = user;
        res.json({ message: 'Login successful', user: userData });
    });
});

// Helper for Local Fallback Chat (Rule-based)
function getLocalFallbackResponse(input, type = 'health') {
    const text = input.toLowerCase();

    if (type === 'education') {
        if (text.includes('math') || text.includes('number') || text.includes('counting')) {
            return "<strong>🔢 The Counting Pearl:</strong> In my hundred years, I have seen that numbers are the language of the stars and the marketplace alike. Just as you count the seeds for your field, math helps you count the fruits of your labor. Do not fear it; it is merely a tool to ensure no one can cheat your hard-earned harvest.";
        } else if (text.includes('science') || text.includes('nature') || text.includes('crop') || text.includes('plant')) {
            return "<strong>🔬 The Earth's Wisdom:</strong> Nature is the greatest teacher. Every leaf is a small hand reaching for the sun, and the soil is the mother's kitchen. When we understand how plants 'breathe' and 'eat', we are not just farmers— we are partners with the Earth herself.";
        } else if (text.includes('coding') || text.includes('javascript') || text.includes('program')) {
            return "<strong>💻 The Digital Loom:</strong> Coding is like weaving a basket with invisible threads. Every row of code must be perfect for the basket to hold water. Start by learning the small knots (logic), and eventually, you will create a tool that serves thousands. It is the new tongue of the modern world.";
        } else if (text.includes('why') || text.includes('value') || text.includes('importance')) {
            return "<strong>🎓 The Light of Knowledge:</strong> My child, I have lived a century, and I can tell you this: money can be stolen, land can be lost, but what you carry in your mind is yours forever. Education is the only lamp that never runs out of oil.";
        } else if (text.includes('learn') || text.includes('study') || text.includes('knowledge')) {
            return "<strong>🌟 The Guru's Welcome:</strong> I have taught many generations, and now I am here for you. Whether it is the mystery of numbers or the secrets of the digital world, I will guide you with the patience of an old tree. What shall we explore together?";
        }
        return "<strong>🌟 Welcome, Learner!</strong> I am the Ydhya Knowledge Guru. I can guide you on <strong>Mathematics, Science, and Coding</strong>. Please ask your question. (Note: Guru is using built-in wisdom while the cloud moves).";
    }

    if (text.includes('fever') || text.includes('temperature') || text.includes('shivering')) {
        return "<strong>🌡️ Fever Management:</strong><br>• <strong>Hydration:</strong> Drink 8-10 glasses of water daily.<br>• <strong>Cooling:</strong> Use room-temperature water for sponging.<br>• <strong>🚨 Hospital Visit:</strong> If fever lasts >3 days or exceeds 103°F.";
    }
    else if (text.includes('cold') || text.includes('cough') || text.includes('flu') || text.includes('throat')) {
        return "<strong>🤧 Respiratory Care:</strong><br>• <strong>Home Remedies:</strong> Honey with ginger or Tulsi tea.<br>• <strong>Gargle:</strong> Warm saltwater gargles.<br>• <strong>🚨 Hospital Visit:</strong> If you have blood in cough, chest pain or rapid breathing.";
    }
    else if (text.includes('pregnancy') || text.includes('pregnant') || text.includes('mother')) {
        return "<strong>🤰 Pregnancy Support:</strong><br>• <strong>Nutrition:</strong> Eat iron-rich foods (Spinach, Jaggery, Pomegranate).<br>• <strong>Checkups:</strong> Visit your local ANM worker regularly for weight check.<br>• <strong>🚨 Hospital Visit:</strong> If bleeding or sudden swelling occurs.";
    }
    else if (text.includes('skin') || text.includes('itching') || text.includes('rash')) {
        return "<strong>🧴 Skin Care Awareness:</strong><br>• <strong>Hygiene:</strong> Bathe daily with mild soap and keep skin dry.<br>• <strong>Home Care:</strong> For minor itching, use Neem-infused water for bathing.<br>• <strong>🚨 Hospital Visit:</strong> If the rash spreads quickly, causes fever, or results in blisters.";
    }
    else if (text.includes('food') || text.includes('eat') || text.includes('nutrition') || text.includes('weakness')) {
        return "<strong>🍎 Nutrition Guidance:</strong><br>• <strong>Balanced Diet:</strong> Eat seasonal fruits, vegetables, and pulses (dal).<br>• <strong>Energy:</strong> Use Jaggery instead of sugar for more iron.<br>• <strong>Cleanliness:</strong> Always wash vegetables before cooking.";
    }
    else if (text.includes('sad') || text.includes('stress') || text.includes('worried') || text.includes('sleep')) {
        return "<strong>🧠 Emotional Support:</strong><br>• <strong>Talk:</strong> Share your worries with a trusted family member or friend.<br>• <strong>Routine:</strong> Try to maintain a regular sleep and meal schedule.<br>• <strong>Help:</strong> Don't hesitate to visit the health center if you feel overwhelmed.";
    }
    else if (text.includes('hygiene') || text.includes('wash') || text.includes('clean') || text.includes('toilet')) {
        return "<strong>🧼 Hygiene Practices:</strong><br>• <strong>Hand Washing:</strong> Wash hands with soap after using the toilet and before eating.<br>• <strong>Surroundings:</strong> Keep water containers covered to prevent mosquitoes.";
    }
    else if (text.includes('emergency') || text.includes('ambulance') || text.includes('accident') || text.includes('blood')) {
        return "<strong>🚨 EMERGENCY ALERT:</strong><br>Go to the nearest hospital immediately. Call <strong>108</strong> for an ambulance. Stay calm, help is available.";
    }

    return "I am the Ydhya Health Assistant. I can guide you on <strong>fever, cold, pregnancy, skin care, nutrition, and hygiene</strong>. Please describe your symptom simply. (Note: AI is currently offline, using built-in health guidance).";
}

// AI Chat Route
app.post('/api/chat', async (req, res) => {
    const { message, type, lang } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    // Dynamic System Prompt based on Bot Type and Language
    let systemPrompt = "";
    const languageNames = { 'hi': 'Hindi', 'te': 'Telugu', 'en': 'English' };
    const currentLang = languageNames[lang] || 'English';

    if (type === 'education') {
        systemPrompt = `You are the 'Ydhya Knowledge Guru', a legendary teacher with 100 years of experience in opening minds across rural India. 
        Your voice is one of elder wisdom—patient, storytelling, and deeply respectful. 
        Instead of 'lessons', you offer 'life-pearls'. Use village metaphors (the harvest, the changing moon, the flow of a river) to explain Mathematics, Science, and the logic of Coding Language. 
        Frame learning not as a duty, but as a superpower (a 'Third Eye') that empowers a person to change their destiny. 
        IMPORTANT: Always respond in OR transliterate to ${currentLang} to ensure the rural user understands easily. 
        Focus strictly on Mathematics, Science, Coding Language, and General Wisdom. Never give medical advice; that is for the Health Bot.`;
    } else {
        systemPrompt = `You are the 'Ydhya Health Assistant', a friendly health awareness guide. Provide simple health tips. 
        IMPORTANT: Always respond in ${currentLang} to ensure the rural user understands easily. 
        1. No prescriptions. 2. Recommend PHC for illness. 3. Call 108 for emergencies.`;
    }

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message }
            ],
            max_tokens: 350
        });
        res.json({ reply: response.choices[0].message.content });
    } catch (error) {
        console.error('OpenAI Error:', error.message);
        const fallbackReply = getLocalFallbackResponse(message, type);
        res.json({ reply: fallbackReply, note: "Fallback mode active" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
