export type ProducerEnv={GEMINI_API_KEY?:string;MODEL_URL?:string;GEMINI_MODEL?:string;MODEL_NAME?:string;MODEL_API_KEY?:string};
export class ProducerError extends Error {status:number;constructor(message:string,status=502){super(message);this.status=status;}}
export const MODEL_URL='https://generativelanguage.googleapis.com/v1beta/interactions';
export const DEFAULT_MODEL='gemini-3.8-flash';
export function configured(key?:string){return !!key?.trim()&&!/replace_with|your_.*key/i.test(key);}
export function modelText(body:unknown):string {
 const data=body as {status?:string;steps?:{type?:string;content?:{type?:string;text?:string}[]}[]};
 if(!data||typeof data!=='object'||data.status==='failed'||data.status==='incomplete')throw new ProducerError('Gemini did not complete the request. Please try again.');
 const output=(data.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(c=>c.type==='text'&&typeof c.text==='string').map(c=>c.text).join('\n');
 if(!output)throw new ProducerError('Gemini returned no usable result. Check the model and API version.');
 return output;
}
export async function requestModel(env:ProducerEnv,input:unknown[],schema:unknown,fetcher:typeof fetch=fetch){
 if(!configured(env.GEMINI_API_KEY))throw new ProducerError('Connect a Gemini API key on the server to use this Gemini feature.',503);
 let endpoint:URL;try{endpoint=new URL(env.MODEL_URL||MODEL_URL);}catch{throw new ProducerError('MODEL_URL is invalid.',503);}
 // Credentials are only sent to Google's documented endpoint, never to a user-supplied URL.
 if(endpoint.origin!=='https://generativelanguage.googleapis.com'||endpoint.pathname!=='/v1beta/interactions'||endpoint.search||endpoint.hash||endpoint.username||endpoint.password)throw new ProducerError('MODEL_URL must point to the official Google Gemini Interactions API.',503);
 const model=env.GEMINI_MODEL||DEFAULT_MODEL;
 if(!/^[a-zA-Z0-9._-]{1,100}$/.test(model))throw new ProducerError('GEMINI_MODEL is invalid.',503);
 let response:Response;
 try{response=await fetcher(endpoint.toString(),{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY!,'Api-Revision':'2026-05-20'},body:JSON.stringify({model,input,store:false,response_format:{type:'text',mime_type:'application/json',schema}}),redirect:'manual',signal:AbortSignal.timeout(90000)});}catch{throw new ProducerError('The connection to Gemini timed out or failed. Try again with a shorter clip.',504);}
 if(!response.ok){if(response.status===429)throw new ProducerError('The Gemini quota or rate limit was reached. Please try again later.',429);
 if(response.status===401||response.status===403)throw new ProducerError('Gemini denied access. Check the API key, project permissions, and service region.',503);
 if(response.status===400||response.status===404)throw new ProducerError('The model could not handle this request. Check that the model supports YouTube links, the video is public, and the clip starts within the video.',502);
 throw new ProducerError('Gemini is temporarily unavailable. Please try again later.');}
 try{return {data:JSON.parse(modelText(await response.json())),model};}catch(e){if(e instanceof ProducerError)throw e;throw new ProducerError('Gemini returned an incomplete response. Please try again.');}
}
