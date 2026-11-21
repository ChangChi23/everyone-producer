import { env } from 'cloudflare:workers';
import { planRequestSchema } from '../../../../lib/producer-contract';
import { makePlan } from '../../../../lib/producer-service';
import { noStore,readBody,producerFailure } from '../../../../lib/producer-http';
export async function POST(request:Request){try{const input=planRequestSchema.safeParse(await readBody(request));if(!input.success)return Response.json({error:'请输入创作想法；一次最多保留 8 条消息，每条不超过 3500 字。'},{status:400,headers:noStore});return Response.json(await makePlan(env,input.data.messages),{headers:noStore});}catch(e){return producerFailure(e);}}
