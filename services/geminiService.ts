
import { GoogleGenAI } from '@google/genai';

// FIX: Per coding guidelines, initialize the Gemini client directly with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAnalysis = async (dataSummary: string): Promise<string> => {
    // FIX: Per coding guidelines, we assume the API key is valid and available, so the explicit check is removed.
    const prompt = `
以下のデータは、ビデオに映っている人物の首の動きを時系列で要約したものです。
各行は[開始時間(秒), 終了時間(秒), 垂直方向の動き, 水平方向の動き]を示しています。

データ:
${dataSummary}

このデータに基づき、以下の点を分析し、簡潔にまとめてください。
1.  最も特徴的だった動きは何か？（例：頻繁にうなずいていた、左右をよく見ていた、など）
2.  その特徴的な動きが見られた時間帯はいつか？
3.  全体的な動きの傾向についてコメントしてください。（例：全体的に動きが少なかった、特定の時間帯に集中して動いていた、など）

出力は日本語で、専門用語を避けて分かりやすく記述してください。
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        return response.text;

    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("AIとの通信中にエラーが発生しました。");
    }
};
