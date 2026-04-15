/**
 * /api/openai.js
 * Lesson Teacher — Tech Bros Africa
 *
 * Server-side proxy for OpenAI DALL-E image generation.
 * The OPENAI_API_KEY never reaches the browser.
 *
 * Set in Vercel: Settings → Environment Variables → OPENAI_API_KEY
 */

export default async function handler(req, res) {

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin',  '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('OPENAI_API_KEY not set in environment variables');
    return res.status(500).json({ error: 'Server configuration error — OpenAI key missing' });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('OpenAI API error:', response.status, data);
      return res.status(response.status).json(data);
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).json(data);

  } catch (error) {
    console.error('Proxy error (openai):', error.message);
    return res.status(500).json({ error: 'Internal server error', detail: error.message });
  }
}
