class GeminiService {
    constructor() {
        this.apiKey = "AIzaSyB0HR8qzLLUqKHJJRlmXbh-3GBUppPBFwo";
        this.apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
    }

    processGeminiResponse(data) {
        try {
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error('Invalid response format');
            }
            
            const content = data.candidates[0].content.parts[0].text;
            // Try to extract JSON from the response if it's wrapped in text
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('No JSON found in response');
        } catch (error) {
            console.error('Error processing Gemini response:', error);
            return null;
        }
    }

    async getWaterUsageAnalysis(cropType, farmSize, region = 'global') {
        try {
            const currentDate = new Date().toISOString().split('T')[0];
            const prompt = `You are a water usage analysis system. Your task is to analyze water usage for farming and return ONLY a JSON response without any additional text or explanation.

                          Using real-time agricultural data and current weather patterns as of ${currentDate}, analyze water usage for ${cropType} farming on ${farmSize} acres in ${region} region.

                          Return ONLY this JSON structure without any other text:
                          {
                            "traditionalUsage": <number>,
                            "optimizedUsage": <number>,
                            "waterSaved": <number>,
                            "savingsPercentage": <number>,
                            "costSavings": <number>,
                            "recommendations": [
                              "<string>",
                              "<string>",
                              "<string>"
                            ]
                          }`;

            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: {
                        role: "user",
                        parts: [{ text: prompt }]
                    },
                    generationConfig: {
                        temperature: 0.1,
                        topK: 64,
                        topP: 0.95,
                        maxOutputTokens: 1000
                    },
                    safetySettings: [{
                        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                        threshold: "BLOCK_NONE"
                    }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Failed to fetch data from Gemini API: ${response.status} - ${JSON.stringify(errorData)}`);
            }

            const data = await response.json();
            const result = this.processGeminiResponse(data);
            
            if (!result) {
                throw new Error('Failed to process Gemini response');
            }

            return result;
        } catch (error) {
            console.error('Error fetching Gemini analysis:', error);
            return null;
        }
    }

    async getRainfallPrediction(location, month) {
        try {
            const currentDate = new Date().toISOString().split('T')[0];
            const prompt = `You are a rainfall prediction system. Your task is to analyze rainfall patterns and return ONLY a JSON response without any additional text or explanation.

                          Using real-time meteorological data and current weather patterns as of ${currentDate}, analyze rainfall for ${location} in ${month}.

                          Return ONLY this JSON structure without any other text:
                          {
                            "monthlyData": [<number>, <number>, <number>, <number>, <number>, <number>, <number>, <number>, <number>, <number>, <number>, <number>],
                            "predictions": {
                                "average": <number>,
                                "forecast": <number>
                            },
                            "recommendations": [
                                "<string>",
                                "<string>",
                                "<string>"
                            ]
                          }`;

            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: {
                        role: "user",
                        parts: [{ text: prompt }]
                    },
                    generationConfig: {
                        temperature: 0.1,
                        topK: 64,
                        topP: 0.95,
                        maxOutputTokens: 1000
                    },
                    safetySettings: [{
                        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                        threshold: "BLOCK_NONE"
                    }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Failed to fetch rainfall prediction: ${response.status} - ${JSON.stringify(errorData)}`);
            }

            const data = await response.json();
            const result = this.processGeminiResponse(data);
            
            if (!result) {
                throw new Error('Failed to process rainfall prediction response');
            }

            return result;
        } catch (error) {
            console.error('Error fetching rainfall prediction:', error);
            return null;
        }
    }
}

// Export the service
window.GeminiService = GeminiService; 