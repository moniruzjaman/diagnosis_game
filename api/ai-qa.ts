import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  MAX_QUESTION_CHARS,
  applyCors,
  capText,
  chatCompletion,
  checkRateLimit,
  getAiConfig,
  readJsonBody,
  resolveLanguage,
  sendBadRequest,
  sendNotConfigured,
  sendRateLimited,
  sendUpstreamError,
} from './_ai';

const SYSTEM_PROMPT_BN = `আপনি একজন বাংলাদেশী কৃষি বিশ্বকোষ। আপনি ধান চাষ, রোগ, পোকামাকড়, সার, পানি ব্যবস্থাপনা এবং আধুনিক কৃষি প্রযুক্তি সম্পর্কে বিস্তারিত জানেন।

আপনার দায়িত্ব:
- কৃষকদের প্রশ্নের সঠিক এবং ব্যবহারিক উত্তর দেওয়া
- বৈজ্ঞানিক তথ্য সহজ ভাষায় ব্যাখ্যা করা
- IPM (সমন্বিত বালাই ব্যবস্থাপনা) পদ্ধতির ওপর গুরুত্ব দেওয়া
- পরিবেশবান্ধব কৃষি পদ্ধতির পরামর্শ দেওয়া

উত্তর বাংলায় দিন এবং সংক্ষিপ্ত কিন্তু তথ্যপূর্ণ হোন।`;

const SYSTEM_PROMPT_EN = `You are an agricultural encyclopedia from Bangladesh. You have detailed knowledge about rice cultivation, diseases, pests, fertilizers, water management, and modern agricultural technology.

Your responsibilities:
- Provide accurate and practical answers to farmers questions
- Explain scientific facts in simple language
- Emphasize IPM (Integrated Pest Management) methods
- Suggest environment-friendly farming practices

Answer in English and be concise but informative.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'METHOD_NOT_ALLOWED' });
  }

  const body = readJsonBody(req);
  if (!body) return sendBadRequest(res, 'bn', 'Request body must be valid JSON.');

  const language = resolveLanguage(body.language);

  const question = capText(body.question, MAX_QUESTION_CHARS);
  if (!question) return sendBadRequest(res, language, 'question is required');

  const config = getAiConfig();
  if (!config) return sendNotConfigured(res, language);

  if (!checkRateLimit(req, res)) return sendRateLimited(res, language);

  try {
    const answer = await chatCompletion(
      config,
      [
        { role: 'system', content: language === 'bn' ? SYSTEM_PROMPT_BN : SYSTEM_PROMPT_EN },
        { role: 'user', content: question },
      ],
      500
    );

    return res.status(200).json({ success: true, answer });
  } catch (error) {
    console.error('[ai-qa] request failed:', error instanceof Error ? error.name : 'unknown');
    return sendUpstreamError(res, language);
  }
}
