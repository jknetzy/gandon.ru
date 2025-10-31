const fetch = require('node-fetch');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    // 🔑 ВСТАВЬ СВОЙ GOOGLE API КЛЮЧ ЗДЕСЬ:
    const API_KEY = 'AIzaSyBD3bEcYcc3lyyKz4xOikgP2rX94NXBHGw';

    console.log('🔑 Using API key:', API_KEY.substring(0, 10) + '...');

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are NovaMed AI - medical assistant. Provide accurate medical information. Answer in user's language.

User: ${message}
Assistant:`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      return res.status(500).json({ error: 'AI service error' });
    }

    const data = await response.json();
    
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      return res.json({ 
        success: true, 
        response: data.candidates[0].content.parts[0].text 
      });
    } else {
      throw new Error('No AI response');
    }

  } catch (error) {
    console.error('Backend error:', error);
    return res.status(500).json({ error: 'Service temporary unavailable' });
  }
};