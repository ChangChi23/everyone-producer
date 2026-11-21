import { env } from 'cloudflare:workers';
import { configured, DEFAULT_MODEL } from '../../../../lib/gemini';
export async function GET(){const e=env as unknown as Record<string,string>;return Response.json({gemini:configured(e.GEMINI_API_KEY),youtube:configured(e.YOUTUBE_API_KEY),model:e.GEMINI_MODEL||DEFAULT_MODEL},{headers:{'Cache-Control':'no-store'}});}
