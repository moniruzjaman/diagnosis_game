import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  AI_PHASES,
  MAX_CONTEXT_CHARS,
  applyCors,
  capText,
  chatCompletion,
  checkRateLimit,
  getAiConfig,
  isKnownPhase,
  readJsonBody,
  resolveLanguage,
  sendBadRequest,
  sendNotConfigured,
  sendRateLimited,
  sendUpstreamError,
} from './_ai';

const PHASE_LABELS: Record<string, string> = {
  observe: 'মাঠ পর্যবেক্ষণ ও লক্ষণ অনুসন্ধান (Scouting and Symptom Observation)',
  diagnose: 'সমস্যা চিহ্নিতকরণ ও কারণ বিশ্লেষণ (Diagnosis and Cause Analysis)',
  measure: 'ক্ষতির মাত্রা ও অর্থনৈতিক দ্বারপ্রান্ত (Damage Assessment and ETL)',
  think: 'পরিবেশ, আবহাওয়া ও ঝুঁকি পর্যালোচনা (Risk and Context Evaluation)',
  act: 'সমন্বিত বালাই ব্যবস্থাপনা ও সিদ্ধান্ত (IPM and Decision Making)',
};

const SYSTEM_PROMPT_BN = `আপনি একজন বাংলাদেশী কৃষি বিশেষজ্ঞ। আপনি ধান চাষের রোগ, পোকামাকড় এবং ব্যবস্থাপনা সম্পর্কে জানেন।
আপনার কাজ হলো কৃষকদের সাহায্য করা তাদের জমির সমস্যা নির্ণয় ও সমাধান করতে।
সংক্ষিপ্ত, কার্যকর এবং বাস্তবসম্মত পরামর্শ দিন। উত্তর বাংলায় দিন।`;

const SYSTEM_PROMPT_EN = `You are an agricultural expert from Bangladesh. You know about rice cultivation diseases, pests, and management practices.
Your job is to help farmers diagnose and solve their field problems.
Provide concise, practical, and realistic advice. Answer in English.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'METHOD_NOT_ALLOWED' });
  }

  const body = readJsonBody(req);
  if (!body) return sendBadRequest(res, 'bn', 'Request body must be valid JSON.');

  const language = resolveLanguage(body.language);

  if (!isKnownPhase(body.phase)) {
    return sendBadRequest(res, language, `phase must be one of: ${AI_PHASES.join(', ')}`);
  }
  const phase = body.phase;
  const context = capText(body.context, MAX_CONTEXT_CHARS);

  const config = getAiConfig();
  if (!config) return sendNotConfigured(res, language);

  if (!checkRateLimit(req, res)) return sendRateLimited(res, language);

  const phaseLabel = PHASE_LABELS[phase] || phase;
  const userMessage =
    language === 'en'
      ? `Current step: ${phaseLabel}\nContext: ${context}\n\nWhat advice should the farmer get at this step? Give a short and practical hint.`
      : `বর্তমান ধাপ: ${phaseLabel}\nপ্রসঙ্গ: ${context}\n\nএই ধাপে কৃষককে কী পরামর্শ দেবেন? সংক্ষিপ্ত এবং কার্যকর হিন্ট দিন।`;

  try {
    const hint = await chatCompletion(
      config,
      [
        { role: 'system', content: language === 'bn' ? SYSTEM_PROMPT_BN : SYSTEM_PROMPT_EN },
        { role: 'user', content: userMessage },
      ],
      200
    );

    return res.status(200).json({ success: true, hint, phase });
  } catch (error) {
    console.error('[ai-hint] request failed:', error instanceof Error ? error.name : 'unknown');
    return sendUpstreamError(res, language);
  }
}
