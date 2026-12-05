import { z } from 'zod';
export const instruments = ['Piano','Guitar','Synth','Strings','Flute','Brass'] as const;
const shortText = z.string().trim().min(1).max(500);
export const planSchema = z.object({
 summary: shortText,
 preferences: z.array(z.string().max(150)).max(8),
 avoid: z.array(z.string().max(150)).max(6),
 question: z.string().max(250),
 queries: z.array(z.string().trim().min(2).max(140)).min(1).max(2),
 filters: z.object({
  artist:z.string().max(100), min:z.string().regex(/^$|^\d{2,3}$/),max:z.string().regex(/^$|^\d{2,3}$/),
  key:z.string().max(20),instrument:z.enum(['',...instruments]),license:z.enum(['','nonprofit','commercial','free','paid','unknown']),complete:z.boolean()
 }).refine(f=>(!f.min||(+f.min>=30&&+f.min<=300))&&(!f.max||(+f.max>=30&&+f.max<=300))&&(!f.min||!f.max||+f.min<=+f.max),'Invalid BPM range'),
 excludedInstruments:z.array(z.enum(instruments)).max(6),
 uncertainties:z.array(z.string().max(250)).max(6)
}).strict();
export type ProducerPlan=z.infer<typeof planSchema>;
export const messageSchema=z.object({role:z.enum(['user','assistant']),text:z.string().trim().min(1).max(3500)}).strict();
export type ProducerMessage=z.infer<typeof messageSchema>;
export const planRequestSchema=z.object({messages:z.array(messageSchema).min(1).max(8)}).strict().refine(b=>b.messages[b.messages.length-1].role==='user','Last message must be user');
export function youtubeId(value:string):string|null {
 try {const url=new URL(value.trim());if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
 const host=url.hostname.toLowerCase();let id:string|null=null;
 if(host==='youtu.be')id=url.pathname.slice(1);
 else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(host)){
 if(url.pathname==='/watch')id=url.searchParams.get('v');
 else {const match=url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/);if(match)id=match[1];}
 }
 return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
 }catch{return null;}
}
export const analysisRequestSchema=z.object({url:z.string().max(500).refine(v=>!!youtubeId(v),'Enter a valid public YouTube video link.'),idea:z.string().trim().min(3).max(2000),start:z.number().int().min(0).max(3600),duration:z.union([z.literal(30),z.literal(60),z.literal(90)])}).strict();
export const analysisSchema=z.object({
 audioAccessible:z.boolean(),summary:shortText,
 observations:z.array(z.object({timestamp:z.string().regex(/^\d{1,3}:[0-5]\d$/),detail:shortText,confidence:z.enum(['low','medium','high'])}).strict()).max(6),
 fit:z.array(z.object({aspect:z.string().min(1).max(100),assessment:shortText,evidence:shortText}).strict()).max(5),
 suggestions:z.array(shortText).max(5),limitations:z.array(shortText).min(1).max(6)
}).strict();
export type BeatAnalysis=z.infer<typeof analysisSchema>;
export function validateAnalysis(value:unknown,start:number,duration:number):BeatAnalysis {
 const data=analysisSchema.parse(value);
 if(data.audioAccessible && data.observations.length === 0)throw new Error('No timestamped observations');
 if(!data.audioAccessible && (data.observations.length||data.fit.length||data.suggestions.length))throw new Error('No audio evidence');
 for(const o of data.observations){const [m,s]=o.timestamp.split(':').map(Number);const t=m*60+s;if(t<start||t>=start+duration)throw new Error('Timestamp outside requested clip');}
 return data;
}
const string={type:'string'}; const strings={type:'array',items:string};
export const planJsonSchema={type:'object',properties:{summary:string,preferences:strings,avoid:strings,question:string,queries:strings,filters:{type:'object',properties:{artist:string,min:string,max:string,key:string,instrument:{type:'string',enum:['',...instruments]},license:{type:'string',enum:['','nonprofit','commercial','free','paid','unknown']},complete:{type:'boolean'}},required:['artist','min','max','key','instrument','license','complete']},excludedInstruments:{type:'array',items:{type:'string',enum:instruments}},uncertainties:strings},required:['summary','preferences','avoid','question','queries','filters','excludedInstruments','uncertainties']};
export const analysisJsonSchema={type:'object',properties:{audioAccessible:{type:'boolean'},summary:string,observations:{type:'array',items:{type:'object',properties:{timestamp:string,detail:string,confidence:{type:'string',enum:['low','medium','high']}},required:['timestamp','detail','confidence']}},fit:{type:'array',items:{type:'object',properties:{aspect:string,assessment:string,evidence:string},required:['aspect','assessment','evidence']}},suggestions:strings,limitations:strings},required:['audioAccessible','summary','observations','fit','suggestions','limitations']};
