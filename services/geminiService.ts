import { GoogleGenAI, Type } from "@google/genai";
import { ProjectFile, AnalysisResponse } from "../types";

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a list of files to determine if they should be purged.
 * To avoid token limits with large folders, we process in batches or send simplified metadata.
 */
export const analyzeFilesWithGemini = async (files: ProjectFile[]): Promise<AnalysisResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your configuration.");
  }

  // Prepare a simplified list for the AI to reduce token usage
  // We only send name, path, size, and last modified date.
  const filesMetadata = files.map(f => ({
    name: f.name,
    path: f.path,
    size: `${(f.size / 1024 / 1024).toFixed(2)} MB`,
    lastModified: new Date(f.lastModified).toISOString().split('T')[0] // YYYY-MM-DD
  }));

  const prompt = `
    أنت خبير في إدارة ملفات المشاريع الهندسية والبرمجية. مهمتك هي تحليل قائمة الملفات التالية وتحديد الملفات التي يجب حذفها لتوفير المساحة.
    
    القواعد الصارمة للحذف:
    1. ملفات النسخ الاحتياطي (Backups): مثل الملفات التي تنتهي بـ .0001.rvt, .bak, .old, .tmp, .log.
    2. الملفات المؤقتة: Thumbs.db, .DS_Store.
    3. ملفات قديمة جداً وغير مهمة: صور عشوائية أو ملفات نصية مؤقتة لم تعدل منذ أكثر من 6 أشهر.
    4. حافظ على الملفات الأساسية للمشروع.

    حلل القائمة المرفقة وأرجع JSON يحدد ما إذا كان يجب حذف الملف ("delete") أو الاحتفاظ به ("keep") مع ذكر السبب والتصنيف.
    
    Project files data:
    ${JSON.stringify(filesMetadata)}
  `;

  // Define the output schema strictly
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          files: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                path: { type: Type.STRING, description: "The relative path of the file to identify it" },
                action: { type: Type.STRING, enum: ["keep", "delete"] },
                reason: { type: Type.STRING, description: "Short reason in Arabic" },
                category: { type: Type.STRING, enum: ["backup", "temp", "old", "media", "document", "other"] }
              },
              required: ["path", "action", "reason", "category"]
            }
          }
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as AnalysisResponse;
  }
  
  throw new Error("فشل في استلام استجابة من الذكاء الاصطناعي");
};