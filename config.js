// Store your API configuration
const config = {
    GEMINI_API_KEY: '', // Add your API key in a secure way, not directly in the code
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent'
};

// Never expose API keys in client-side code in production
// Use environment variables or backend services to handle API keys securely 