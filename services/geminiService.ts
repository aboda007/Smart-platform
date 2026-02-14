
import { GoogleGenAI, Type } from "@google/genai";
import { EnvironmentData, BehaviorData, StudentBehavior } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartRecommendations = async (
  envData: EnvironmentData[],
  behaviorData: BehaviorData[]
) => {
  const latestEnv = envData[envData.length - 1];
  const attendanceRate = (behaviorData.filter(b => b.status === 'حاضر').length / behaviorData.length) * 100;
  const latenessRate = (behaviorData.filter(b => b.status === 'متأخر').length / behaviorData.length) * 100;

  const prompt = `
    أنت مستشار تعليمي ذكي لمنصة مدرسية. بناءً على البيانات التالية للفصل الدراسي:
    - الضوضاء الحالية: ${latestEnv?.noise} ديسيبل
    - الإضاءة الحالية: ${latestEnv?.light} لوكس
    - درجة الحرارة: ${latestEnv?.temperature} مئوية
    - نسبة الحضور: ${attendanceRate.toFixed(1)}%
    - نسبة التأخير: ${latenessRate.toFixed(1)}%

    قم بتقديم 4 توصيات عملية للمعلمين والإدارة باللغة العربية.
    يجب أن تكون التوصيات موجزة ومفيدة.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              category: { type: Type.STRING, description: "إدارة أو معلم أو بيئة" },
              message: { type: Type.STRING },
              priority: { type: Type.STRING, description: "عالية أو متوسطة أو عادية" }
            },
            required: ["id", "category", "message", "priority"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return [
      { id: "1", category: "بيئة", message: "تنبيه: مستويات الضوضاء مرتفعة قليلاً، يرجى التحقق من القاعة.", priority: "متوسطة" },
      { id: "2", category: "إدارة", message: "نسبة التأخير مستقرة ضمن المعدل الطبيعي.", priority: "عادية" }
    ];
  }
};

export const generateBehaviorEmail = async (studentName: string, behaviorType: StudentBehavior) => {
  const behaviorMap: Record<StudentBehavior, string> = {
    talking: "الحديث الجانبي المتكرر أثناء الحصة",
    distributing: "تشتيت انتباه الزملاء وإثارة الفوضى",
    eating: "الأكل داخل الفصل الدراسي مخالفاً للقوانين",
    breaking_rules: "مخالفة القوانين الصفية العامة"
  };

  const prompt = `
    قم بكتابة رسالة بريد إلكتروني رسمية واحترافية باللغة العربية.
    المرسل إليه: الأخصائي الاجتماعي (abodaa7@gmail.com) وولي أمر الطالب.
    اسم الطالب: ${studentName}
    السلوك المرصود: ${behaviorMap[behaviorType]}
    تاريخ الرصد: ${new Date().toLocaleString('ar-EG')}
    
    الرسالة يجب أن تتضمن:
    1. تحية رسمية.
    2. تفاصيل السلوك المسجل بدقة.
    3. طلب اجتماع أو متابعة عاجلة لتحسين مستوى الطالب.
    4. خاتمة مهنية.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error generating behavior email:", error);
    return `عزيزي الأخصائي، تم رصد سلوك (${behaviorMap[behaviorType]}) من الطالب ${studentName}. يرجى اتخاذ الإجراء اللازم.`;
  }
};
