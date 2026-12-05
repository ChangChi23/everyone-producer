import { configured, DEFAULT_MODEL, MODEL_URL, ProducerError, requestModel } from './gemini.ts';
import type { ProducerEnv } from './gemini.ts';

type TextEndpoint = { url: URL; protocol: 'ollama' | 'chat-completions'; model: string };

function textEndpoint(env: ProducerEnv): TextEndpoint | null {
  const address = env.MODEL_URL?.trim() || MODEL_URL;
  if (address === MODEL_URL) return null;

  let url: URL;
  try {
    url = new URL(address);
  } catch {
    throw new ProducerError('MODEL_URL is invalid.', 503);
  }
  const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) ||
      url.username || url.password || url.search || url.hash) {
    throw new ProducerError('Use a server-configured HTTPS model URL or a local loopback address.', 503);
  }

  const path = url.pathname.replace(/\/$/, '');
  const protocol = path.endsWith('/api/chat') ? 'ollama'
    : path.endsWith('/chat/completions') ? 'chat-completions'
    : null;
  if (!protocol) {
    throw new ProducerError('MODEL_URL must end in /api/chat or /chat/completions for a non-Gemini text model.', 503);
  }
  const model = env.MODEL_NAME?.trim();
  if (!model || model.length > 200 || /[\x00-\x1f\x7f]/.test(model)) {
    throw new ProducerError('Set MODEL_NAME to the name of a model installed on your text server.', 503);
  }
  return { url, protocol, model };
}

export function textModelStatus(env: ProducerEnv) {
  try {
    const endpoint = textEndpoint(env);
    if (endpoint) return { configured: true, provider: 'external' as const, model: endpoint.model };
    return { configured: configured(env.GEMINI_API_KEY), provider: 'gemini' as const, model: env.GEMINI_MODEL || DEFAULT_MODEL };
  } catch {
    return { configured: false, provider: 'external' as const, model: null };
  }
}

export async function requestTextPlan(
  env: ProducerEnv,
  instructions: string,
  schema: unknown,
  fetcher: typeof fetch = fetch,
) {
  const endpoint = textEndpoint(env);
  if (!endpoint) return requestModel({ ...env, MODEL_URL }, [{ type: 'text', text: instructions }], schema, fetcher);

  const { url, protocol, model } = endpoint;
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const key = env.MODEL_API_KEY?.trim();
  if (configured(key)) {
    if (url.protocol !== 'https:') throw new ProducerError('MODEL_API_KEY requires an HTTPS model endpoint.', 503);
    headers.set('Authorization', `Bearer ${key}`);
  }

  const messages = [{ role: 'user', content: `${instructions}\nReturn a JSON object matching this schema:\n${JSON.stringify(schema)}` }];
  // Some compatible servers do not implement dedicated structured-output fields.
  // The prompt supplies the complete schema and the plan route validates the result.
  const requestBody = { model, messages, stream: false, ...(protocol === 'ollama' ? { format: schema } : {}) };
  let response: Response;
  try {
    response = await fetcher(url.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody),
      redirect: 'manual',
      signal: AbortSignal.timeout(90000),
    });
  } catch {
    throw new ProducerError('Could not reach the configured text model. Check that the model server is running.', 504);
  }

  if (response.status === 429) throw new ProducerError('The text model rate limit was reached. Try again later.', 429);
  if (response.status === 401 || response.status === 403) {
    throw new ProducerError('The text model refused access. Check the server credentials.', 503);
  }
  if (!response.ok) throw new ProducerError('The text model could not complete the request. Check MODEL_URL and MODEL_NAME.');

  try {
    const result = await response.json() as {
      message?: { content?: string };
      choices?: { message?: { content?: string } }[];
    };
    const content = protocol === 'ollama' ? result.message?.content : result.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('Missing text message');
    const json = content.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
    return { data: JSON.parse(json), model };
  } catch {
    throw new ProducerError('The text model did not return usable JSON. Try a different model or a shorter idea.');
  }
}
