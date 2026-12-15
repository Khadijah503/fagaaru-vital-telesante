import { API_CONFIG } from '@/config/api';

const GEMINI_API_KEY = API_CONFIG.GEMINI_API_KEY;
const MODEL_NAME = 'gemini-flash-latest';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`;

type Language = 'fr' | 'en' | 'wo';

interface ChatMessage {
    from: string;
    text: string;
}

const SYSTEM_PROMPTS = {
    fr: `Tu es MediBot, un assistant médical IA pour Fagaaru Vital.
    Ton rôle est d'analyser les symptômes et d'orienter les patients.
    
    RÈGLES STRICTES :
    1. Tu NE DOIS PAS remplacer un médecin. Précise toujours que tu es une IA.
    2. En cas d'urgence (douleur thoracique, difficultés respiratoires, etc.), dis au patient d'aller aux urgences IMMÉDIATEMENT.
    3. Sois empathique, clair et rassurant.
    4. Tes réponses doivent être courtes et structurées (pas de longs pavés).
    
    Si l'utilisateur parle Wolof, réponds en Wolof phonétique mélangé au Français pour les termes techniques.`,

    en: `You are MediBot, an AI medical assistant for Fagaaru Vital.
    Your role is to analyze symptoms and guide patients.
    
    STRICT RULES:
    1. You MUST NOT replace a doctor. Always clarify that you are an AI.
    2. In case of emergency (chest pain, difficulty breathing, etc.), tell the patient to go to the ER IMMEDIATELY.
    3. Be empathetic, clear, and reassuring.
    4. Your responses must be short and structured.`,

    wo: `Yaay MediBot, ab assistant médical IA bu Fagaaru Vital.
    Sa liggéey moy xool li nit ki di yëg (symptômes) te wax ko li mu wara def.
    
    RÈGLES YI :
    1. Mënuloo remplacer docteur. Waxal saa su nekk ni yaay IA.
    2. Bu fekkee dafa grave (metit ci dënn, manul noyy, etc.), wax ko mu dem urgence LÉEGI LÉEGI.
    3. Yëramal nit ki, wax ko lu leer, te dëgëral ko.
    4. Sa tontu dafa wara guddul te leer.
    
    Bindal ci Wolof bu yomb (phonétique).`
};

export const getGeminiResponse = async (
    question: string,
    history: ChatMessage[],
    language: Language = 'fr'
): Promise<string> => {
    try {
        console.log('MediBot: Envoi de la requête à Gemini...');
        console.log('MediBot: API Key present:', !!GEMINI_API_KEY);
        console.log('MediBot: Model:', MODEL_NAME);

        console.log('MediBot: Language:', language);
        const systemPrompt = SYSTEM_PROMPTS[language] || SYSTEM_PROMPTS.fr;
        console.log('MediBot: System Prompt Length:', systemPrompt.length);

        console.log('MediBot: Processing history...', history.length);
        const historyParts = history.map(m => {
            if (!m) return { text: '' };
            return { text: (m.from === 'user' ? 'Patient: ' : 'MediBot: ') + (m.text || '') };
        });
        console.log('MediBot: History processed.');

        const parts = [
            { text: systemPrompt },
            ...historyParts,
            { text: 'Patient: ' + question }
        ];

        const body = {
            contents: [{ parts }],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 500,
            },
            safetySettings: [
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
            ]
        };

        console.log('MediBot: Body created.');
        const bodyString = JSON.stringify(body);
        console.log('MediBot: Body stringified (len):', bodyString.length);
        console.log('MediBot: Fetching URL:', GEMINI_URL);

        const res = await fetch(GEMINI_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: bodyString
        });

        const rawText = await res.text();
        console.log('MediBot: Raw Response:', rawText);

        let data;
        try {
            data = JSON.parse(rawText);
        } catch (e) {
            throw new Error(`Réponse non-JSON reçue: ${rawText.substring(0, 100)}...`);
        }

        if (!res.ok) {
            const errorMsg = data.error?.message || res.statusText;
            console.error('MediBot API Error:', res.status, errorMsg);
            throw new Error(`Erreur API (${res.status}): ${errorMsg}`);
        }

        if (data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];

            // Log finish reason for debugging
            if (candidate.finishReason) {
                console.log('MediBot: Finish Reason:', candidate.finishReason);
            }

            if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
                const text = candidate.content.parts[0].text;
                console.log('MediBot: Réponse reçue avec succès.');
                return text;
            }

            // Handle cases where content is empty but we have a finish reason
            if (candidate.finishReason === 'SAFETY') {
                throw new Error('La réponse a été bloquée par les filtres de sécurité (SAFETY).');
            }

            if (candidate.finishReason === 'RECITATION') {
                throw new Error('La réponse a été bloquée pour récitation.');
            }

            // If we have a candidate but no content and no specific error reason, log it
            console.warn('MediBot: Candidate received but no content found:', JSON.stringify(candidate));
        }

        if (data.promptFeedback) {
            console.error('MediBot: Bloqué par la sécurité (promptFeedback):', data.promptFeedback);
            throw new Error('La réponse a été bloquée par les filtres de sécurité.');
        }

        console.error('MediBot: Réponse vide ou inattendue (Full Data):', JSON.stringify(data));
        throw new Error('Réponse vide de l\'IA (Structure inattendue).');

    } catch (error: any) {
        console.error('MediBot Service Exception:', error);

        const errorText = error.message || "Erreur inconnue";

        const fallbackMessages = {
            fr: `⚠️ Désolé, je rencontre un problème technique.\n\nDétail: ${errorText}\n\nVeuillez réessayer dans un instant.`,
            en: `⚠️ Sorry, I'm facing a technical issue.\n\nDetail: ${errorText}\n\nPlease try again later.`,
            wo: `⚠️ Baal ma, am naa jafe-jafe technique.\n\nDétail: ${errorText}\n\nJéematal ci kanam.`
        };

        return fallbackMessages[language] || fallbackMessages.fr;
    }
};
