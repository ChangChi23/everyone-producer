import { ProducerError } from './gemini.ts';
export const noStore={'Cache-Control':'no-store'};
export async function readBody(request:Request){
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)throw new ProducerError('不允许跨站提交请求。',403);
 if(!request.headers.get('content-type')?.includes('application/json'))throw new ProducerError('请求必须为 JSON。',415);
 if(Number(request.headers.get('content-length')||0)>40000)throw new ProducerError('请求过长，请缩短创作描述。',413);
 const reader=request.body?.getReader();if(!reader)throw new ProducerError('请求不能为空。',400);
 const chunks:Uint8Array[]=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>40000){await reader.cancel();throw new ProducerError('请求过长，请缩短创作描述。',413);}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw new ProducerError('无法读取请求内容。',400);}
}
export function producerFailure(error:unknown){return Response.json({error:error instanceof ProducerError?error.message:'服务暂时无法处理这个请求。'},{status:error instanceof ProducerError?error.status:502,headers:noStore});}
