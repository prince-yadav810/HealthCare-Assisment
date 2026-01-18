/**
 * Healthcare Support App - Backend Server
 * Express server with Gemini API integration
 */

// Load environment variables first
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// In-memory storage for requests (optional feature)
const requestsStore = [];

/**
 * Call Gemini API to summarize/process the health message
 * @param {string} message - User's health issue message
 * @returns {Promise<string>} - AI generated summary
 */
async function getAISummary(message) {
    const apiKey = process.env.GEMINI_API_KEY;

    // Check if API key is configured
    if (!apiKey) {
        console.log('Warning: Gemini API key not configured, using fallback response');
        return generateFallbackResponse(message);
    }

    try {
        // Gemini API endpoint
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${apiKey}`;

        // Prepare the prompt for summarization
        const prompt = `You are a healthcare support assistant for an NGO. 
Summarize the following health concern in a professional and empathetic manner. 
Include a brief recommendation if appropriate.
Keep the response concise (2-3 sentences).

User's message: "${message}"

Provide a helpful summary:`;

        // Make API request
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        const data = await response.json();

        // Extract the generated text
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const aiText = data.candidates[0].content.parts[0].text;
            console.log('AI Summary generated successfully');
            return aiText;
        } else {
            console.error('Gemini API Error Response:', JSON.stringify(data, null, 2));
            return generateFallbackResponse(message);
        }
    } catch (error) {
        console.error('Gemini API Request Failed:', error);
        if (error.response) {
            console.error('Error Status:', error.response.status);
            console.error('Error Data:', await error.response.text());
        }
        return generateFallbackResponse(message);
    }
}

/**
 * Generate a fallback response when API is not available
 * @param {string} message - User's message
 * @returns {string} - Fallback summary
 */
function generateFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Keyword matching for simulated AI response
    if (lowerMessage.includes('headache') || lowerMessage.includes('head')) {
        return "User reports symptoms of headache. Recommended to rest in a dark room and stay hydrated. Consult a doctor if pain persists.";
    }
    if (lowerMessage.includes('fever') || lowerMessage.includes('hot')) {
        return "User indicates fever symptoms. Monitor temperature and stay hydrated. Seek medical attention if fever exceeds 39°C (102°F) or lasts more than 3 days.";
    }
    if (lowerMessage.includes('knee') || lowerMessage.includes('leg') || lowerMessage.includes('joint')) {
        return "User reports joint/knee pain. Recommended R.I.C.E protocol (Rest, Ice, Compression, Elevation). Consult a physiotherapist if mobility is affected.";
    }
    if (lowerMessage.includes('stomach') || lowerMessage.includes('pain') || lowerMessage.includes('belly')) {
        return "User reports abdominal pain. Avoid solid foods for a few hours. If pain is severe or accompanied by other symptoms, seek immediate medical care.";
    }
    if (lowerMessage.includes('tired') || lowerMessage.includes('fatigue') || lowerMessage.includes('weak')) {
        return "User reports unexplained fatigue and weakness. Ensure adequate sleep and nutrition. Blood tests recommended to check for deficiencies (e.g., Iron, B12).";
    }
    if (lowerMessage.includes('rash') || lowerMessage.includes('skin') || lowerMessage.includes('itch')) {
        return "User describes skin rash/irritation. Avoid scratching and keep the area clean. Consult a dermatologist to rule out allergic reactions or infections.";
    }

    // Default empathetic response
    return "User has submitted a health concern. Details noted. A healthcare coordinator will review this case within 24 hours.";
}

// ==================== ROUTES ====================

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Healthcare Support Server is running' });
});

// Main POST endpoint for form submission
app.post('/submit', async (req, res) => {
    console.log('Received submission request');

    try {
        const { name, email, phone, message } = req.body;

        // Basic validation
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                error: 'Please provide name, email, and message'
            });
        }

        console.log(`Processing request from: ${name} (${email})`);

        // Get AI summary of the message
        const aiSummary = await getAISummary(message);

        // Store the request (optional in-memory storage)
        const newRequest = {
            id: Date.now(),
            name,
            email,
            phone: phone || 'Not provided',
            message,
            aiSummary,
            timestamp: new Date().toISOString()
        };
        requestsStore.push(newRequest);
        console.log(`Request stored. Total requests: ${requestsStore.length}`);

        // Send success response
        res.json({
            success: true,
            message: 'Request submitted successfully',
            aiSummary: aiSummary
        });

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({
            success: false,
            error: 'An error occurred while processing your request'
        });
    }
});

// Optional: Get all stored requests (for debugging/demo)
app.get('/requests', (req, res) => {
    res.json({
        total: requestsStore.length,
        requests: requestsStore
    });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
app.listen(PORT, () => { 
    console.log('Healthcare Support Server Started');
    console.log(`Server running on: http://localhost:${PORT}`);
    console.log(`API Key configured: ${process.env.GEMINI_API_KEY ? 'Yes' : 'No'}`);
});
