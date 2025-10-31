/* ===================================
   AI API Client
=================================== */

import AI_CONFIG from './config.js';

// Rate limiting configuration
const RATE_LIMIT = {
    MAX_REQUESTS_PER_MINUTE: 20,
    requests: [],
    resetTimer: null
};

// Error messages
const ERROR_MESSAGES = {
    RATE_LIMIT: "You've sent too many messages. Please wait a moment before trying again.",
    API_ERROR: "I'm having trouble connecting to the AI service. Please try again later.",
    NETWORK_ERROR: "Network error. Please check your internet connection.",
    INVALID_KEY: "Authentication error. Please check your API configuration."
};

export async function sendAIRequest(messages) {
    // Check rate limit
    if (isRateLimited()) {
        throw new Error(ERROR_MESSAGES.RATE_LIMIT);
    }

    try {
        // Convert chat messages to Gemini format
        const lastMessage = messages[messages.length - 1];
        const systemPrompt = messages[0].content;
        // Send request to local proxy which holds the API key securely
        const response = await fetch('/api/gemini', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `${systemPrompt}\n\nUser: ${lastMessage.content}`
                    }]
                }],
                generationConfig: {
                    temperature: AI_CONFIG.TEMPERATURE
                }
            })
        });

        // Handle rate limiting response from API
        if (response.status === 429) {
            throw new Error(ERROR_MESSAGES.RATE_LIMIT);
        }

        // Handle authentication error
        if (response.status === 401) {
            throw new Error(ERROR_MESSAGES.INVALID_KEY);
        }

        if (!response.ok) {
            throw new Error(ERROR_MESSAGES.API_ERROR);
        }

        // Track request for rate limiting
        trackRequest();

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        if (error.message === ERROR_MESSAGES.RATE_LIMIT ||
            error.message === ERROR_MESSAGES.INVALID_KEY) {
            throw error;
        }
        
        // Handle network errors
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
        }

        throw new Error(ERROR_MESSAGES.API_ERROR);
    }
}

function isRateLimited() {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Remove requests older than 1 minute
    RATE_LIMIT.requests = RATE_LIMIT.requests.filter(time => time > oneMinuteAgo);

    return RATE_LIMIT.requests.length >= RATE_LIMIT.MAX_REQUESTS_PER_MINUTE;
}

function trackRequest() {
    RATE_LIMIT.requests.push(Date.now());

    // Set up reset timer if not already running
    if (!RATE_LIMIT.resetTimer) {
        RATE_LIMIT.resetTimer = setInterval(() => {
            const now = Date.now();
            const oneMinuteAgo = now - 60000;
            RATE_LIMIT.requests = RATE_LIMIT.requests.filter(time => time > oneMinuteAgo);

            // Clear interval if no recent requests
            if (RATE_LIMIT.requests.length === 0) {
                clearInterval(RATE_LIMIT.resetTimer);
                RATE_LIMIT.resetTimer = null;
            }
        }, 60000);
    }
}