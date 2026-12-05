import { env } from 'cloudflare:workers';
import { analysisRequestSchema } from '../../../../lib/producer-contract';
import { analyzeBeat } from '../../../../lib/producer-service';
import { noStore,readBody,producerFailure } from '../../../../lib/producer-http';
export async function POST(request:Request){try{const input=analysisRequestSchema.safeParse(await readBody(request));if(!input.success)return Response.json({error:'Enter a public YouTube link, a brief of 3–2,000 characters, and a valid 30-, 60-, or 90-second clip.'},{status:400,headers:noStore});return Response.json(await analyzeBeat(env,input.data),{headers:noStore});}catch(e){return producerFailure(e);}}
