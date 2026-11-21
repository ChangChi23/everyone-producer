export type ProducerEnv={GEMINI_API_KEY?:string;MODEL_URL?:string;GEMINI_MODEL?:string};
export class ProducerError extends Error {status:number;constructor(message:string,status=502){super(message);this.status=status;}}
export const MODEL_URL='https://generativelanguage.googleapis.com/v1beta/interactions';
export const DEFAULT_MODEL='gemini-4-hydrogen';
export function configured(key?:string){return !!key?.trim()&&!/replace_with|your_.*key/i.test(key);}
export function modelText(body:unknown):string {
 const data=body as {status?:string;steps?:{type?:string;content?:{type?:string;text?:string}[]}[]};
 if(!data||typeof data!=='object'||data.status==='failed'||data.status==='incomplete')throw new ProducerError('模型未完成分析，请稍后重试。');
 const output=(data.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(c=>c.type==='text'&&typeof c.text==='string').map(c=>c.text).join('\n');
 if(!output)throw new ProducerError('模型没有返回可用结果。请检查模型与接口版本。');
 return output;
}
export async function requestModel(env:ProducerEnv,input:unknown[],schema:unknown,fetcher:typeof fetch=fetch){
 if(!configured(env.GEMINI_API_KEY))throw new ProducerError('创作助手还未连接 Gemini。配置服务端 GEMINI_API_KEY 后，即可理解想法并分析公开 YouTube 片段。',503);
 let endpoint:URL;try{endpoint=new URL(env.MODEL_URL||MODEL_URL);}catch{throw new ProducerError('MODEL_URL 配置不正确。',503);}
 // Credentials are only sent to Google's documented endpoint, never to a user-supplied URL.
 if(endpoint.origin!=='https://generativelanguage.googleapis.com'||endpoint.pathname!=='/v1beta/interactions'||endpoint.search||endpoint.hash||endpoint.username||endpoint.password)throw new ProducerError('MODEL_URL 必须使用 Google Gemini Interactions 官方接口。',503);
 const model=env.GEMINI_MODEL||DEFAULT_MODEL;
 if(!/^[a-zA-Z0-9._-]{1,100}$/.test(model))throw new ProducerError('GEMINI_MODEL 配置不正确。',503);
 let response:Response;
 try{response=await fetcher(endpoint.toString(),{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY!,'Api-Revision':'2026-05-20'},body:JSON.stringify({model,input,store:false,response_format:{type:'text',mime_type:'application/json',schema}}),signal:AbortSignal.timeout(90000)});}catch{throw new ProducerError('模型连接超时或网络不可用。可缩短分析片段后重试。',504);}
 if(!response.ok){if(response.status===429)throw new ProducerError('模型调用额度或速率已达限制，请稍后再试。',429);
 if(response.status===401||response.status===403)throw new ProducerError('Gemini 拒绝访问，请检查密钥、项目权限及服务可用地区。',503);
 if(response.status===400||response.status===404)throw new ProducerError('模型或视频无法处理。请确认模型支持 YouTube URL，且视频公开、片段起点有效。',502);
 throw new ProducerError('模型服务暂时不可用，请稍后再试。');}
 try{return {data:JSON.parse(modelText(await response.json())),model};}catch(e){if(e instanceof ProducerError)throw e;throw new ProducerError('模型返回的内容格式不完整，请重试。');}
}
