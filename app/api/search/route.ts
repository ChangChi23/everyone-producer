import { env } from 'cloudflare:workers';
import { configured } from '../../../lib/gemini';
import { beatSearchQuery } from '../../../lib/youtube-search';
import { parseMetadata } from '../../../lib/beats';
export async function GET(request: Request) {
 const url = new URL(request.url); const q=(url.searchParams.get('q')||'').trim();
 const headers={'Cache-Control':'no-store'};
 if(q.length<2||q.length>160)return Response.json({error:'请输入 2–160 个字符的参考歌手或关键词。'},{status:400,headers});
 const apiKey=(env as unknown as Record<string,string>).YOUTUBE_API_KEY;
 if(!configured(apiKey))return Response.json({error:'YouTube 实时搜索尚未配置 API key。你可以先使用演示曲库体验筛选。',code:'NOT_CONFIGURED'},{status:503,headers});
 try {
  const search=new URL('https://www.googleapis.com/youtube/v3/search');
  search.search=new URLSearchParams({key:apiKey,part:'snippet',type:'video',q:beatSearchQuery(q),maxResults:'50',videoEmbeddable:'true'}).toString();
  const result=await fetch(search,{signal:AbortSignal.timeout(12000)});
  if(!result.ok)return Response.json({error:result.status===403?'YouTube 暂时拒绝请求，请检查 API key、接口启用状态或当日配额。':'YouTube 搜索暂时不可用，请稍后重试。'},{status:502,headers});
  const data=await result.json() as {items?:{id:{videoId:string}}[]};
  const ids=(data.items||[]).map(v=>v.id.videoId).filter(Boolean);
  if(!ids.length)return Response.json({beats:[],total:0},{headers});
  const detail=new URL('https://www.googleapis.com/youtube/v3/videos'); detail.search=new URLSearchParams({key:apiKey,part:'snippet',id:ids.join(',')}).toString();
  const response=await fetch(detail,{signal:AbortSignal.timeout(12000)});
  if(!response.ok)return Response.json({error:'未能读取视频详情，请稍后重试。'},{status:502,headers});
  const details=await response.json() as {items?:{id:string;snippet:{title:string;description:string;channelTitle:string;publishedAt:string;thumbnails?:{medium?:{url:string}}}}[]};
  const beats=(details.items||[]).map(({id,snippet:s})=>({id,title:s.title,producer:s.channelTitle,description:s.description,artist:q,mood:'YouTube / Creator metadata',published:s.publishedAt,thumbnail:s.thumbnails?.medium?.url,...parseMetadata(s.title,s.description)}));
  return Response.json({beats,total:beats.length},{headers});
 }catch{return Response.json({error:'搜索连接超时或网络不可用，请稍后再试。'},{status:502,headers});}
}
