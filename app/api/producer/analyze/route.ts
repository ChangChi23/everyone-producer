import { env } from 'cloudflare:workers';
import { analysisRequestSchema } from '../../../../lib/producer-contract';
import { analyzeBeat } from '../../../../lib/producer-service';
import { noStore,readBody,producerFailure } from '../../../../lib/producer-http';
export async function POST(request:Request){try{const input=analysisRequestSchema.safeParse(await readBody(request));if(!input.success)return Response.json({error:'请填写有效的公开 YouTube 链接、3–2000 字创作目标，以及有效的 30/60/90 秒片段。'},{status:400,headers:noStore});return Response.json(await analyzeBeat(env,input.data),{headers:noStore});}catch(e){return producerFailure(e);}}
