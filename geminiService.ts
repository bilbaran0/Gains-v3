import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const validateChoreCompletion = async (
  base64Image: string,
  taskTitle: string
): Promise<{ isValid: boolean; comment: string; bonusStars: number }> => {
  try {
    const prompt = `
      Sen "Bizim Ev" adlı bir uygulamanın eğlenceli ve esprili yapay zeka hakemisin.
      Kullanıcı "${taskTitle}" görevini yaptığını iddia ediyor ve bir fotoğraf yükledi.
      
      Fotoğrafı analiz et:
      1. Fotoğraf bu görevle ilgili mi?
      2. İş iyi yapılmış mı?
      
      Eğer fotoğraf tamamen alakasızsa (örneğin karanlık bir ekran, tamamen başka bir nesne), reddet.
      Eğer ilgiliyse, kısa, Türkçe, esprili ve motive edici bir yorum yap. BeReal veya Instagram tarzı genç bir dil kullan.
      Eğer iş çok iyi yapılmışsa 0 ile 5 arasında ekstra bonus yıldız ver.
      
      JSON formatında yanıt ver.
    `;

    // Remove header from base64 string if present
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: { type: Type.BOOLEAN },
            comment: { type: Type.STRING },
            bonusStars: { type: Type.INTEGER }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    
    return { isValid: false, comment: "Üzgünüm, bir hata oluştu.", bonusStars: 0 };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { 
      isValid: true, 
      comment: "Yapay zeka şu an meşgul ama sana güveniyorum! Harikasın.", 
      bonusStars: 0 
    };
  }
};

export const suggestRewards = async (userInterests: string): Promise<string[]> => {
    // Placeholder for future feature
    return ["Film Gecesi", "Masaj", "Kahvaltı Ismarlama"];
};