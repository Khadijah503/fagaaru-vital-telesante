import cors from 'cors';
import express from 'express';
import { analyzeVitals } from './analyzer';
import { generateUserInfo, generateVitalSigns } from './simulator';

import { getMedicalProfile, getUserByPhone, initDb, saveMedicalProfile, saveUser } from './database';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Database
initDb();

// Maintain a single source of truth for vitals and user
let currentUser = generateUserInfo(); // Default simulated user
let currentEnvTemp = 28; // Default environmental temp (Celsius)
let currentVitals = generateVitalSigns(currentUser.age, currentEnvTemp);

// Update vitals every 7 seconds
setInterval(() => {
    // Simulate slight env temp fluctuation
    currentEnvTemp = 28 + (Math.random() * 4 - 2); // 26-30°C base
    if (currentUser.region === 'Tambacounda' || currentUser.region === 'Kaolack') {
        currentEnvTemp += 10; // Hotter regions
    }

    currentVitals = generateVitalSigns(currentUser.age, currentEnvTemp);
}, 7000);

app.post('/api/register', async (req, res) => {
    const { prenom, nom, phone, age, region } = req.body;
    if (prenom && nom && phone) {
        const newUser = {
            name: `${prenom} ${nom}`,
            phone,
            age: age ? parseInt(age) : 30,
            region: region || 'Dakar'
        };

        try {
            await saveUser(newUser);
            currentUser = newUser;
            res.json({ success: true, user: currentUser });
        } catch (error) {
            console.error('Database error:', error);
            res.status(500).json({ success: false, message: 'Database error' });
        }
    } else {
        res.status(400).json({ success: false, message: 'Missing fields' });
    }
});

app.post('/api/login', async (req, res) => {
    const { phone } = req.body;
    if (phone) {
        try {
            const user = await getUserByPhone(phone);
            if (user) {
                currentUser = user;
                res.json({ success: true, user });
            } else {
                res.status(404).json({ success: false, message: 'User not found' });
            }
        } catch (error) {
            console.error('Database error:', error);
            res.status(500).json({ success: false, message: 'Database error' });
        }
    } else {
        res.status(400).json({ success: false, message: 'Missing phone number' });
    }
});

app.get('/api/vitals', (req, res) => {
    const analysis = analyzeVitals(currentVitals);

    res.json({
        vitals: currentVitals,
        user: currentUser,
        envTemp: parseFloat(currentEnvTemp.toFixed(1)),
        analysis,
    });
});

app.post('/api/medical-profile', async (req, res) => {
    const { phone, gender, blood_type, allergies, antecedents } = req.body;
    if (phone) {
        try {
            await saveMedicalProfile({
                user_phone: phone,
                gender,
                blood_type,
                allergies,
                antecedents
            });
            res.json({ success: true });
        } catch (error) {
            console.error('Database error:', error);
            res.status(500).json({ success: false, message: 'Database error' });
        }
    } else {
        res.status(400).json({ success: false, message: 'Missing phone number' });
    }
});

app.get('/api/medical-profile/:phone', async (req, res) => {
    const { phone } = req.params;
    try {
        const profile = await getMedicalProfile(phone);
        if (profile) {
            res.json({ success: true, profile });
        } else {
            res.json({ success: true, profile: null });
        }
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
