import { ProducerError } from './gemini.ts';
export const noStore={'Cache-Control':'no-store'};
export async function readBody(request:Request){
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)throw new ProducerError('Cross-site requests are not allowed.',403);
 if(!request.headers.get('content-type')?.includes('application/json'))throw new ProducerError('The request body must be JSON.',415);
 if(Number(request.headers.get('content-length')||0)>40000)throw new ProducerError('The request is too long. Shorten your description and try again.',413);
 const reader=request.body?.getReader();if(!reader)throw new ProducerError('The request body cannot be empty.',400);
 const chunks:Uint8Array[]=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>40000){await reader.cancel();throw new ProducerError('The request is too long. Shorten your description and try again.',413);}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw new ProducerError('The request body could not be read.',400);}
}
export function producerFailure(error:unknown){return Response.json({error:error instanceof ProducerError?error.message:'The service could not process this request. Please try again.'},{status:error instanceof ProducerError?error.status:502,headers:noStore});}
