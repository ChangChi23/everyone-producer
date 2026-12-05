import { env } from 'cloudflare:workers';
import { planRequestSchema } from '../../../../lib/producer-contract';
import { makePlan } from '../../../../lib/producer-service';
import { noStore,readBody,producerFailure } from '../../../../lib/producer-http';
export async function POST(request:Request){try{const input=planRequestSchema.safeParse(await readBody(request));if(!input.success)return Response.json({error:'Describe your idea. The conversation can include up to eight messages of 3,500 characters each.'},{status:400,headers:noStore});return Response.json(await makePlan(env,input.data.messages),{headers:noStore});}catch(e){return producerFailure(e);}}
