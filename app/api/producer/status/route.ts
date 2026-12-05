import { env } from 'cloudflare:workers';
import { configured } from '../../../../lib/gemini';
import { textModelStatus } from '../../../../lib/text-model';

export async function GET() {
  const text = textModelStatus(env);
  return Response.json({
    gemini: configured(env.GEMINI_API_KEY),
    youtube: configured(env.YOUTUBE_API_KEY),
    planning: text.configured,
    planningProvider: text.provider,
    model: text.model,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
