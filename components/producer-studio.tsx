'use client';
import { useEffect,useRef,useState } from 'react';
import { AudioLines,Bookmark,Check,MessageCircle,Headphones,Send,Search,RotateCcw,ExternalLink,Play,Info,LoaderCircle } from 'lucide-react';
import type { BeatAnalysis,ProducerPlan,ProducerMessage } from '../lib/producer-contract';
import { youtubeId } from '../lib/producer-contract';
import { beatSearchQuery, youtubeSearchUrl } from '../lib/youtube-search';
export const exampleIdea='我想写一首凌晨开车时听的 melodic rap，有点孤独但不要太丧。参考 Drake，钢琴少一点，给人声留空间。';
const examplePlan:ProducerPlan={summary:'你想要一个克制、有深夜氛围的 Drake / melodic rap 方向，情绪孤独，但仍有流动感。',preferences:['Drake / melodic rap','深夜、克制的情绪','优先寻找稀疏编曲的描述'],avoid:['钢琴不要太突出'],question:'你更希望慢速叙述，还是能跟着摇的中速律动？',queries:['Drake atmospheric melodic type beat','Drake late night minimal type beat'],filters:{artist:'Drake',min:'',max:'',key:'',instrument:'',license:'',complete:false},excludedInstruments:[],uncertainties:['没有指定 BPM 和调性，暂时不限制。','人声空间需要试听后判断；标题与描述不能证实。']};
type StudioProps = {
 onSearch: (query: string, plan: ProducerPlan, demo: boolean) => Promise<void>;
 searching: boolean;
 seedUrl: { url: string; revision: number } | null;
 savedIds: string[];
 onSaveLink: (url: string, label: string) => void;
};
type AnalysisResult={analysis:BeatAnalysis;model:string;url:string;videoId:string;start:number;duration:number;idea:string};
export function ProducerStudio({ onSearch, searching, seedUrl, savedIds, onSaveLink }: StudioProps){
 const [panel,setPanel]=useState<'idea'|'listen'>('idea');const [input,setInput]=useState('');const [messages,setMessages]=useState<ProducerMessage[]>([]);
 const [plan,setPlan]=useState<ProducerPlan|null>(null);const [demo,setDemo]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const [status,setStatus]=useState<{gemini:boolean;youtube:boolean}|null>(null);const [statusFailed,setStatusFailed]=useState(false);
 const controller=useRef<AbortController|null>(null);
 useEffect(()=>{const ac=new AbortController();fetch('/api/producer/status',{signal:ac.signal}).then(async r=>{if(!r.ok)throw new Error();setStatus(await r.json() as {gemini:boolean;youtube:boolean});}).catch(()=>{if(!ac.signal.aborted)setStatusFailed(true);});return()=>{ac.abort();controller.current?.abort();};},[]);
 useEffect(()=>{if(seedUrl)setPanel('listen');},[seedUrl]);
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;const idea=input.trim();if(idea.length<3){setError('告诉我多一点：你想做什么样的歌？');return;}
 setBusy(true);setError('');const history:ProducerMessage[]=[...(demo?[]:messages).slice(-6),{role:'user',text:idea}];
 const ac=new AbortController();controller.current=ac;
 try{const response=await fetch('/api/producer/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history}),signal:ac.signal});const data=await response.json() as {error?:string;plan:ProducerPlan};if(!response.ok)throw new Error(data.error||'暂时无法理解这个想法，请重试。');setPlan(data.plan);setMessages([...history,{role:'assistant',text:JSON.stringify(data.plan).slice(0,3500)}]);setInput('');setDemo(false);}catch(e){if(!ac.signal.aborted)setError(e instanceof Error?e.message:'请求失败，请重试。');}finally{if(!ac.signal.aborted)setBusy(false);}
 }
 function reset(){controller.current?.abort();setBusy(false);setMessages([]);setPlan(null);setInput('');setError('');setDemo(false);}
 const brief=plan?[plan.summary,...plan.preferences,...plan.avoid.map(a=>'避免：'+a)].join('\n'):input;
 return <section id="producer-studio" className="producer-studio" aria-label="创作工作室"><div className="studio-head"><div><div className="eyebrow">YOUR IDEA IS THE STARTING POINT</div><h2>先聊你的想法<span>，再找声音。</span></h2></div><div className="studio-tabs" role="group" aria-label="工作室模式"><button className={panel==='idea'?'active':''} aria-pressed={panel==='idea'} onClick={()=>setPanel('idea')}><MessageCircle size={17}/>聊创作</button><button className={panel==='listen'?'active':''} aria-pressed={panel==='listen'} onClick={()=>setPanel('listen')}><Headphones size={17}/>听这首 Beat</button></div></div>
 <div className="connection-strip"><span className={status?.gemini?'connected':''}>创作与听音助手：{status?status.gemini?'已配置':'待配置':statusFailed?'状态读取失败':'检查中'}</span><span className={status?.youtube?'connected':''}>YouTube 搜索：{status?status.youtube?'已配置':'待配置':statusFailed?'状态读取失败':'检查中'}</span></div>
 <div hidden={panel!=='idea'}><div className="idea-layout"><div className="idea-composer"><div className="studio-kicker"><AudioLines size={19}/>你的创作，不必从参数开始。</div><p>场景、情绪、参考歌手、想怎样唱，都可以直接说。</p>{messages.filter(m=>m.role==='user').length>0&&<div className="conversation-history" aria-label="本次创作对话">{messages.filter(m=>m.role==='user').map((m,i)=><div className="user-message" key={i}><span>你</span>{m.text}</div>)}</div>}<form onSubmit={submit}><label className="sr-only" htmlFor="creative-idea">你的创作想法或后续反馈</label><textarea id="creative-idea" rows={4} maxLength={2000} value={input} onChange={e=>setInput(e.target.value)} placeholder={plan?'继续说：这个方向不错，但我想要更快一点，保留吉他…':exampleIdea}/><div className="composer-actions"><span>{input.length} / 2000</span><button className="search-button" disabled={busy||searching} type="submit">{busy?<LoaderCircle className="spin" size={17}/>:<Send size={17}/>} {busy?'正在整理方向…':plan&&!demo?'调整我的方向':'理解我的想法'}</button></div></form><p className="processing-note">发送后，创作描述会交给 Google Gemini 处理。本次对话仅保留在当前页面。</p>{error&&<div className="error-message" role="alert">{error}</div>}<div className="studio-shortcuts"><button disabled={busy} onClick={()=>setInput(exampleIdea)}>填入灵感示例</button><button disabled={busy||searching} onClick={()=>{setPlan(examplePlan);setInput('');setMessages([]);setDemo(true);setError('');}}>体验演示流程</button>{plan&&<button onClick={reset} disabled={searching}><RotateCcw size={14}/>新想法</button>}</div></div>
 <div className="creative-brief" aria-live="polite">{plan?<><div className="brief-label">{demo?'预设演示方向 · 非 AI 实时结果':'我理解的创作方向 · 基于文字'}</div><h3>{plan.summary}</h3><div className="brief-tags">{plan.preferences.map((s,i)=><span key={i}>{s}</span>)}</div>{plan.avoid.length>0&&<p className="avoid-note">尽量避免：{plan.avoid.join(' · ')}</p>}{plan.question&&<div className="producer-question"><MessageCircle size={17}/><p>{plan.question}<small>可以在左侧回答，也可以先按当前方向找。</small></p></div>}<div className="brief-searches">
 {plan.queries.map((query, index) => (
  <EditableSearch
   key={`${index}:${query}`}
   query={query}
   index={index}
   disabled={busy || searching}
   searchInApp={!demo && status?.youtube !== false}
   onSearch={value => onSearch(value, plan, false)}
  />
 ))}
</div>
<div className="studio-shortcuts">
 {demo && (
  <button disabled={busy || searching} onClick={() => onSearch(plan.queries[0], plan, true)}>
   <Search size={15}/>用演示曲库试筛选
  </button>
 )}
 <button onClick={() => setPanel('listen')}><Headphones size={15}/>找到伴奏后，粘贴视频链接</button>
</div>
<ul className="brief-uncertainties">{plan.uncertainties.map((s,i)=><li key={i}>{s}</li>)}</ul></>:<div className="brief-placeholder"><div className="brief-orbit"><AudioLines size={36}/></div><h3>像和制作人坐在一起。</h3><p>先理解你的表达，再给出可调整的方向。<br/>你不用提前知道 BPM 或 Key。</p><div><span>描述想法</span><i/> <span>寻找候选</span><i/><span>听音分析</span></div></div>}</div></div></div><div hidden={panel!=='listen'}><BeatListener active={panel==='listen'} seedUrl={seedUrl?.url||''} seedRevision={seedUrl?.revision||0} brief={brief.slice(0,2000)} connected={status?.gemini??null} savedIds={savedIds} onSaveLink={onSaveLink}/></div>
 </section>;
}
function EditableSearch({ query, index, disabled, searchInApp, onSearch }: {
 query: string;
 index: number;
 disabled: boolean;
 searchInApp: boolean;
 onSearch: (query: string) => void;
}) {
 const [value, setValue] = useState(query);
 const text = value.trim();
 const canSearch = !disabled && text.length >= 2;
 const externalUrl = youtubeSearchUrl(beatSearchQuery(text));
 return (
  <div className="editable-search">
   <label>搜索方向 {index + 1}
    <input value={value} maxLength={140} onChange={event => setValue(event.target.value)} disabled={disabled}/>
   </label>
   <div className="editable-search-actions">
    {searchInApp && (
     <button className="brief-search-action" disabled={!canSearch} onClick={() => onSearch(text)}>
      <Search size={16}/>站内搜索
     </button>
    )}
    {canSearch ? (
     <a className="brief-search-action" href={externalUrl} target="_blank" rel="noopener noreferrer">
      <ExternalLink size={16}/>在 YouTube 搜索
     </a>
    ) : (
     <button className="brief-search-action" disabled><ExternalLink size={16}/>在 YouTube 搜索</button>
    )}
    {value !== query && <button className="edit-search-reset" disabled={disabled} onClick={() => setValue(query)}>恢复建议</button>}
   </div>
  </div>
 );
}
function BeatListener({ seedUrl, seedRevision, brief, connected, active, savedIds, onSaveLink }: {
 active: boolean;
 seedUrl: string;
 seedRevision: number;
 brief: string;
 connected: boolean | null;
 savedIds: string[];
 onSaveLink: (url: string, label: string) => void;
}) {
 const [url,setUrl]=useState(seedUrl);const [idea,setIdea]=useState(brief);const [start,setStart]=useState('0');const [duration,setDuration]=useState(60);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [result,setResult]=useState<AnalysisResult|null>(null);const [seek,setSeek]=useState(0);
 const [bookmarkLabel, setBookmarkLabel] = useState('');
 const acRef=useRef<AbortController|null>(null);const generation=useRef(0);const previousBrief=useRef(brief);
 useEffect(()=>{const previous=previousBrief.current;setIdea(current=>!current||current===previous?brief:current);previousBrief.current=brief;},[brief]);
 useEffect(()=>()=>{acRef.current?.abort();},[]);
 useEffect(()=>{generation.current++;acRef.current?.abort();setBusy(false);setUrl(seedUrl);setBookmarkLabel('');setResult(null);setError('');setStart('0');setSeek(0);},[seedUrl,seedRevision]);
 const id=youtubeId(url);const isSaved = id !== null && savedIds.includes(id);const currentMatches=!!result&&result.videoId===id&&result.idea===idea.trim()&&result.start===Number(start)&&result.duration===duration;
 async function analyze(e:React.FormEvent){e.preventDefault();if(busy)return;setError('');
 if(!id){setError('请输入有效的公开 YouTube 视频链接。');return;}if(idea.trim().length<3){setError('请描述你想怎样使用这首 beat，至少 3 个字。');return;}
 const seconds=Number(start);if(!Number.isInteger(seconds)||seconds<0||seconds>3600){setError('起点需要是 0–3600 之间的整数秒。');return;}
 setBusy(true);setResult(null);const ac=new AbortController();acRef.current=ac;const g=++generation.current;
 try{const r=await fetch('/api/producer/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,idea:idea.trim(),start:seconds,duration}),signal:ac.signal});const data=await r.json() as AnalysisResult&{error?:string};if(!r.ok)throw new Error(data.error||'分析暂时不可用。');if(g===generation.current){setResult(data);setSeek(seconds);}}catch(e){if(!ac.signal.aborted)setError(e instanceof Error?e.message:'分析失败，请重试。');}finally{if(g===generation.current)setBusy(false);}
 }
 function cancel(){generation.current++;acRef.current?.abort();setBusy(false);setError('已停止等待。模型服务若已开始处理，仍可能计费。');}
 return <div className="listen-layout"><div><form onSubmit={analyze} className="listen-form"><label>公开 YouTube 视频链接<input type="url" required disabled={busy} value={url} maxLength={500} onChange={e=>{if(youtubeId(e.target.value)!==id)setBookmarkLabel('');setUrl(e.target.value);setResult(null);setSeek(0);}} placeholder="https://www.youtube.com/watch?v=…"/></label><label>你想用这首 Beat 做什么？<textarea required disabled={busy} value={idea} onChange={e=>setIdea(e.target.value)} maxLength={2000} rows={3} placeholder="例如：主歌想用低声叙述，副歌半说半唱，想知道哪里适合进入…"/></label><div className="clip-settings"><label>片段起点（秒）<input type="number" required min="0" max="3600" step="1" disabled={busy} value={start} onChange={e=>setStart(e.target.value)}/></label><label>分析时长<select disabled={busy} value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value="30">30 秒</option><option value="60">60 秒</option><option value="90">90 秒</option></select></label></div><button className="search-button" type="submit" disabled={busy}>{busy?<LoaderCircle size={18} className="spin"/>:<Headphones size={18}/>} {busy?'正在分析视频中的音频…':'分析这段伴奏'}</button>{busy&&<button className="cancel-analysis" type="button" onClick={cancel}>停止等待</button>}<p className="processing-note">点击分析会将公开视频链接和创作目标交给 Google Gemini，可能消耗你的 API 额度。本站不提取、下载或保存音频。</p>{connected===false&&<div className="setup-notice"><Info size={16}/><span>听音助手待连接 Gemini API key。你仍可用右侧播放器试听公开视频。</span></div>}{error&&<div className="error-message" role="alert">{error}</div>}</form></div>
 <div className="listening-output">{id?<div className="youtube-listening-player"><>{active&&<iframe key={`${id}:${seek}`} title="YouTube 伴奏试听" src={`https://www.youtube.com/embed/${id}?start=${seek}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>}</><a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/>在 YouTube 打开</a>
 <div className="link-bookmark">
  {isSaved ? (
   <p role="status"><Check size={17}/>已收藏这首伴奏</p>
  ) : (
   <>
    <label>收藏名称（可选）<input value={bookmarkLabel} maxLength={100} onChange={event => setBookmarkLabel(event.target.value)} placeholder="例如：深夜吉他 Beat"/></label>
    <button className="secondary-button" onClick={() => onSaveLink(url, bookmarkLabel)}><Bookmark size={16}/>收藏这首伴奏</button>
   </>
  )}
 </div></div>:<div className="listen-placeholder"><Headphones size={38}/><h3>从“像什么”，到“听到了什么”。</h3><p>粘贴公开的 YouTube 链接，或从搜索结果选择一首 beat。只分析你选定的片段。</p></div>}
 {busy&&<div className="analysis-progress" role="status"><AudioLines size={24}/><div>正在寻找可听见的依据<p>只分析选定片段；不会根据封面或标题编造听感。</p></div></div>}
 {currentMatches&&result&&<div className="analysis-result" aria-live="polite"><div className="brief-label">{result.analysis.audioAccessible?'模型听感分析 · 需要你试听核对':'音频无法确认 · 未生成听感结论'}</div><h3>{result.analysis.summary}</h3><p className="analysis-scope">本次范围：{result.start}–{result.start+result.duration} 秒（若视频更短，以视频结束为止）</p>{result.analysis.observations.length>0&&<section><h4>片段中的听感观察</h4>{result.analysis.observations.map((o,i)=><div key={i} className="audio-observation"><button onClick={()=>{const [m,s]=o.timestamp.split(':').map(Number);setSeek(m*60+s);}} aria-label={`试听 ${o.timestamp}`}><Play size={12}/>{o.timestamp}</button><p>{o.detail}<small>模型自评把握：{{low:'低',medium:'中',high:'高'}[o.confidence]} · 非校准概率</small></p></div>)}</section>}{result.analysis.fit.length>0&&<section><h4>与你想法的关系</h4>{result.analysis.fit.map((f,i)=><div className="fit-item" key={i}><strong>{f.aspect}</strong><p>{f.assessment}</p><small>依据：{f.evidence}</small></div>)}</section>}{result.analysis.suggestions.length>0&&<section><h4>可以试试的创作方式</h4><ul>{result.analysis.suggestions.map((s,i)=><li key={i}>{s}</li>)}</ul></section>}<section className="analysis-limits"><h4>仍然不能确定的部分</h4><ul>{result.analysis.limitations.map((s,i)=><li key={i}>{s}</li>)}</ul><p>听感分析不提供使用授权，也不会修改搜索卡片中的 BPM、Key 或授权字段。</p></section></div>}
 </div></div>;
}
