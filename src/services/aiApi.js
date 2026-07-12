/**
 * AI Backend API Service
 * 
 * Update the API_BASE_URL to match your machine's local IP address or emulator address.
 * Examples: 
 * - Android Emulator: 'http://10.0.2.2:8000'
 * - Real Device (Wi-Fi): 'http://192.168.x.x:8000'
 */
const API_BASE_URL = process.env.EXPO_PUBLIC_AI_API_URL || 'http://192.168.1.217:8000'; 

export const aiApi = {
  /**
   * Analyze food image via Vision API
   * @param {string} imageUri - Local file URI from camera/picker
   */
  analyzeFoodImage: async (imageUri) => {
    try {
      const filename = imageUri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image`;

      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        name: filename,
        type: type,
      });

      const response = await fetch(`${API_BASE_URL}/api/vision/analyze-food`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      return await response.json();
    } catch (error) {
      console.error('API analyzeFoodImage Error:', error);
      throw error;
    }
  },

  /**
   * Get risk score and recommendation for food
   * @param {number} sugar_g 
   * @param {number} carbs_g 
   */
  getFoodScore: async (sugar_g, carbs_g) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/food/score`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sugar_g, carbs_g }),
      });

      if (!response.ok) {
        throw new Error('Failed to score food');
      }

      return await response.json();
    } catch (error) {
      console.error('API getFoodScore Error:', error);
      throw error;
    }
  },

  /**
   * Predict tomorrow's glucose and risk percent
   * @param {Array<number>} recentReadings 
   * @param {number} carbsTrend - Recent average carbs intake
   * @param {number} medAdherence - 0.0 to 1.0
   */
  predictGlucose: async (recentReadings, carbsTrend, medAdherence) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/predict/glucose`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recent_readings: recentReadings,
          carbs_intake_trend: carbsTrend,
          medication_adherence: medAdherence
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to predict glucose');
      }

      return await response.json();
    } catch (error) {
      console.error('API predictGlucose Error:', error);
      throw error;
    }
  },

  /**
   * Get daily insights
   * @param {number} currentAvgGlucose 
   * @param {number} pastAvgGlucose 
   * @param {boolean} missedMeds 
   * @param {number} carbsOverTargetCount 
   */
  getDailyInsights: async (currentAvgGlucose, pastAvgGlucose, missedMeds, carbsOverTargetCount) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/insights/daily`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_avg_glucose: currentAvgGlucose,
          past_avg_glucose: pastAvgGlucose,
          missed_meds: missedMeds,
          carbs_over_target_count: carbsOverTargetCount
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch daily insights');
      }

      return await response.json();
    } catch (error) {
      console.error('API getDailyInsights Error:', error);
      throw error;
    }
  },

  /**
   * Send text to the AI chatbot directly from the frontend
   * @param {string} message 
   * @param {Array} history
   * @param {Object} contextData - e.g. dailyLimit, todaySugarTotal, remainingSugar
   */
  sendChatText: async (message, history = [], contextData = null) => {
    try {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey.includes('...')) {
        return {
          response: 'API key Gemini belum diset di frontend. Isi `EXPO_PUBLIC_GEMINI_API_KEY` lalu restart app.'
        };
      }

      const contents = history
        .filter(item => item && item.role && Array.isArray(item.parts))
        .map(item => ({
          role: item.role,
          parts: item.parts.map(part => ({ text: String(part.text || '') }))
        }));

      if (contents.length === 0) {
        let systemPrompt = `[SYSTEM CONTEXT - DO NOT REPLY]:
You are a health AI assistant to help users manage their daily sugar intake, food consumption, and safe recommendations for their blood sugar condition.`;

        if (contextData) {
          systemPrompt += `\n\nCurrent user data:
- Daily sugar intake limit: ${contextData.dailyLimit || 0} grams
- Sugar consumed today: ${contextData.todaySugarTotal || 0} grams
- Remaining limit today: ${contextData.remainingSugar || 0} grams`;
        }

        systemPrompt += `\n\nYour tasks:
- Provide realistic, practical, and blood-sugar-friendly food/drink suggestions.
- Always consider the remaining daily sugar limit when giving recommendations.
- If a suggestion risks exceeding the sugar limit, give a clear warning and offer a safer alternative.
- Use warm, polite, concise, and easy-to-understand English.
- If the user sends a photo of food, help identify it generally and estimate its nutritional content if possible.
- If there is not enough data, honestly state that you can only provide an estimate.
- Do not provide medical diagnoses. For serious conditions or health complaints, suggest consulting a doctor.
- Focus on education, reminders, and supporting healthy eating habits.`;

        contents.push({
          role: 'user',
          parts: [{ text: systemPrompt }]
        });
        contents.push({
          role: 'model',
          parts: [{
            text: 'Understood. I will answer concisely, friendly, and focus on health education.'
          }]
        });
      }

      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({ contents }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Gemini direct API failed:", errText);
        return {
          response: 'Sorry, the AI is unable to respond at the moment. Please try again shortly.'
        };
      }

      const json = await response.json();
      const aiResponseText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!aiResponseText) {
        return {
          response: 'Sorry, the AI has not returned a valid response. Please try again shortly.'
        };
      }

      return { response: aiResponseText };
    } catch (error) {
      console.error('API sendChatText Error:', error);
      return {
        response: 'Sorry, the AI is currently experiencing issues. Please try again shortly.'
      };
    }
  },

  /**
   * Estimate nutrition facts using AI when database values are 0
   * @param {string} foodName 
   */
  estimateNutrition: async (foodName) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/food/estimate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ food_name: foodName }),
      });

      if (!response.ok) {
        throw new Error('Failed to estimate nutrition');
      }

      return await response.json();
    } catch (error) {
      console.error('API estimateNutrition Error:', error);
      throw error;
    }
  }
};
