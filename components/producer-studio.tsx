'use client';
import { useEffect,useRef,useState } from 'react';
import { AudioLines,Bookmark,Check,MessageCircle,Headphones,Send,Search,RotateCcw,ExternalLink,Play,Info,LoaderCircle } from 'lucide-react';
import type { BeatAnalysis,ProducerPlan,ProducerMessage } from '../lib/producer-contract';
import { youtubeId } from '../lib/producer-contract';
import { beatSearchQuery, youtubeSearchUrl } from '../lib/youtube-search';
export const exampleIdea='I want a melodic rap track for a late-night drive. A little lonely, with a Drake reference, less piano, and room for vocals.';
const examplePlan:ProducerPlan={summary:'A restrained, Drake-inspired melodic rap beat with the feel of a late-night drive.',preferences:['Drake / melodic rap','Restrained, late-night mood','Sparse arrangements'],avoid:['Prominent piano'],question:'Would you prefer a slow storytelling feel or a midtempo groove?',queries:['Drake atmospheric melodic type beat','Drake late night minimal type beat'],filters:{artist:'Drake',min:'',max:'',key:'',instrument:'',license:'',complete:false},excludedInstruments:[],uncertainties:['BPM and key are open.','Listen for how much room the arrangement leaves for vocals.']};
type ConnectionStatus = { gemini: boolean; youtube: boolean; planning: boolean; planningProvider: 'gemini' | 'external' };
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
 const [status,setStatus]=useState<ConnectionStatus|null>(null);const [statusFailed,setStatusFailed]=useState(false);
 const controller=useRef<AbortController|null>(null);
 useEffect(()=>{const ac=new AbortController();fetch('/api/producer/status',{signal:ac.signal}).then(async r=>{if(!r.ok)throw new Error();setStatus(await r.json() as ConnectionStatus);}).catch(()=>{if(!ac.signal.aborted)setStatusFailed(true);});return()=>{ac.abort();controller.current?.abort();};},[]);
 useEffect(()=>{if(seedUrl)setPanel('listen');},[seedUrl]);
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;const idea=input.trim();if(idea.length<3){setError('Tell us a little more about the track you want to make.');return;}
 setBusy(true);setError('');const history:ProducerMessage[]=[...(demo?[]:messages).slice(-6),{role:'user',text:idea}];
 const ac=new AbortController();controller.current=ac;
 try{const response=await fetch('/api/producer/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history}),signal:ac.signal});const data=await response.json() as {error?:string;plan:ProducerPlan};if(!response.ok)throw new Error(data.error||'We could not develop a direction for this idea. Please try again.');setPlan(data.plan);setMessages([...history,{role:'assistant',text:JSON.stringify(data.plan).slice(0,3500)}]);setInput('');setDemo(false);}catch(e){if(!ac.signal.aborted)setError(e instanceof Error?e.message:'The request failed. Please try again.');}finally{if(!ac.signal.aborted)setBusy(false);}
 }
 function reset(){controller.current?.abort();setBusy(false);setMessages([]);setPlan(null);setInput('');setError('');setDemo(false);}
 const brief=plan?[plan.summary,...plan.preferences,...plan.avoid.map(a=>'Avoid: '+a)].join('\n'):input;
 return <section id="producer-studio" className="producer-studio" aria-label="Creative studio"><div className="studio-head"><div><div className="eyebrow">YOUR IDEA IS THE STARTING POINT</div><h2>Start with your idea.<span> Find your sound.</span></h2></div><div className="studio-tabs" role="group" aria-label="Studio mode"><button className={panel==='idea'?'active':''} aria-pressed={panel==='idea'} onClick={()=>setPanel('idea')}><MessageCircle size={17}/>Develop an Idea</button><button className={panel==='listen'?'active':''} aria-pressed={panel==='listen'} onClick={()=>setPanel('listen')}><Headphones size={17}/>Listen &amp; Analyze</button></div></div>
 <div className="connection-strip">
  <span className={status?.planning ? 'connected' : ''}>Idea model: {status ? status.planning ? 'Configured' : 'Setup needed' : statusFailed ? 'Status unavailable' : 'Checking…'}</span>
  <span className={status?.gemini ? 'connected' : ''}>Audio analysis: {status ? status.gemini ? 'Configured' : 'Setup needed' : statusFailed ? 'Status unavailable' : 'Checking…'}</span>
  <span className={status?.youtube ? 'connected' : ''}>YouTube search: {status ? status.youtube ? 'Configured' : 'Setup needed' : statusFailed ? 'Status unavailable' : 'Checking…'}</span>
 </div>
 <div hidden={panel!=='idea'}><div className="idea-layout"><div className="idea-composer"><div className="studio-kicker"><AudioLines size={19}/>Tell us what you want to make.</div><p>Describe the mood, a reference artist, or how you want to perform it.</p>{messages.filter(m=>m.role==='user').length>0&&<div className="conversation-history" aria-label="Current conversation">{messages.filter(m=>m.role==='user').map((m,i)=><div className="user-message" key={i}><span>You</span>{m.text}</div>)}</div>}<form onSubmit={submit}><label className="sr-only" htmlFor="creative-idea">Your idea or feedback</label><textarea id="creative-idea" rows={4} maxLength={2000} value={input} onChange={e=>setInput(e.target.value)} placeholder={plan?'e.g. Keep the guitar and try a faster groove…':exampleIdea}/><div className="composer-actions"><span>{input.length} / 2000</span><button className="search-button" disabled={busy||searching} type="submit">{busy?<LoaderCircle className="spin" size={17}/>:<Send size={17}/>} {busy?'Developing your idea…':plan&&!demo?'Refine My Idea':'Develop My Idea'}</button></div></form><p className="processing-note">{status?.planningProvider === 'gemini' ? 'Google Gemini processes your description.' : 'The configured model processes your description.'} This conversation stays in the current page session.</p>{error&&<div className="error-message" role="alert">{error}</div>}<div className="studio-shortcuts"><button disabled={busy} onClick={()=>setInput(exampleIdea)}>Use an example</button><button disabled={busy||searching} onClick={()=>{setPlan(examplePlan);setInput('');setMessages([]);setDemo(true);setError('');}}>Try the demo</button>{plan&&<button onClick={reset} disabled={searching}><RotateCcw size={14}/>New idea</button>}</div></div>
 <div className="creative-brief" aria-live="polite">{plan?<><div className="brief-label">{demo?'PREWRITTEN DEMO':'CREATIVE DIRECTION'}</div><h3>{plan.summary}</h3><div className="brief-tags">{plan.preferences.map((s,i)=><span key={i}>{s}</span>)}</div>{plan.avoid.length>0&&<p className="avoid-note">Try to avoid: {plan.avoid.join(' · ')}</p>}{plan.question&&<div className="producer-question"><MessageCircle size={17}/><p>{plan.question}<small>Reply with a preference or search using the current direction.</small></p></div>}<div className="brief-searches">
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
   <Search size={15}/>Try the Demo Library
  </button>
 )}
 <button onClick={() => setPanel('listen')}><Headphones size={15}/>Paste a beat link to listen</button>
</div>
<ul className="brief-uncertainties">{plan.uncertainties.map((s,i)=><li key={i}>{s}</li>)}</ul></>:<div className="brief-placeholder"><div className="brief-orbit"><AudioLines size={36}/></div><h3>A starting point for your next track.</h3><p>Describe the track in your own words. You can refine the search terms after you get suggestions.</p><div><span>Describe an idea</span><i/> <span>Find beats</span><i/><span>Analyze audio</span></div></div>}</div></div></div><div hidden={panel!=='listen'}><BeatListener active={panel==='listen'} seedUrl={seedUrl?.url||''} seedRevision={seedUrl?.revision||0} brief={brief.slice(0,2000)} connected={status?.gemini??null} savedIds={savedIds} onSaveLink={onSaveLink}/></div>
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
   <label>Search direction {index + 1}
    <input value={value} maxLength={140} onChange={event => setValue(event.target.value)} disabled={disabled}/>
   </label>
   <div className="editable-search-actions">
    {searchInApp && (
     <button className="brief-search-action" disabled={!canSearch} onClick={() => onSearch(text)}>
      <Search size={16}/>Search here
     </button>
    )}
    {canSearch ? (
     <a className="brief-search-action" href={externalUrl} target="_blank" rel="noopener noreferrer">
      <ExternalLink size={16}/>Search on YouTube
     </a>
    ) : (
     <button className="brief-search-action" disabled><ExternalLink size={16}/>Search on YouTube</button>
    )}
    {value !== query && <button className="edit-search-reset" disabled={disabled} onClick={() => setValue(query)}>Restore suggestion</button>}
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
 if(!id){setError('Enter a valid public YouTube video link.');return;}if(idea.trim().length<3){setError('Describe how you want to use this beat in at least three characters.');return;}
 const seconds=Number(start);if(!Number.isInteger(seconds)||seconds<0||seconds>3600){setError('Enter a whole number between 0 and 3,600 seconds.');return;}
 setBusy(true);setResult(null);const ac=new AbortController();acRef.current=ac;const g=++generation.current;
 try{const r=await fetch('/api/producer/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,idea:idea.trim(),start:seconds,duration}),signal:ac.signal});const data=await r.json() as AnalysisResult&{error?:string};if(!r.ok)throw new Error(data.error||'Analysis is temporarily unavailable.');if(g===generation.current){setResult(data);setSeek(seconds);}}catch(e){if(!ac.signal.aborted)setError(e instanceof Error?e.message:'Analysis failed. Please try again.');}finally{if(g===generation.current)setBusy(false);}
 }
 function cancel(){generation.current++;acRef.current?.abort();setBusy(false);setError('Stopped waiting. Google may still count a request that is already processing.');}
 return <div className="listen-layout"><div><form onSubmit={analyze} className="listen-form"><label>Public YouTube video link<input type="url" required disabled={busy} value={url} maxLength={500} onChange={e=>{if(youtubeId(e.target.value)!==id)setBookmarkLabel('');setUrl(e.target.value);setResult(null);setSeek(0);}} placeholder="https://www.youtube.com/watch?v=…"/></label><label>What do you want to make with this beat?<textarea required disabled={busy} value={idea} onChange={e=>setIdea(e.target.value)} maxLength={2000} rows={3} placeholder="e.g. A quiet spoken verse and a sung hook. Where could the vocals enter?"/></label><div className="clip-settings"><label>Start time in seconds<input type="number" required min="0" max="3600" step="1" disabled={busy} value={start} onChange={e=>setStart(e.target.value)}/></label><label>Clip length<select disabled={busy} value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value="30">30 seconds</option><option value="60">60 seconds</option><option value="90">90 seconds</option></select></label></div><button className="search-button" type="submit" disabled={busy}>{busy?<LoaderCircle size={18} className="spin"/>:<Headphones size={18}/>} {busy?'Analyzing the audio…':'Analyze This Clip'}</button>{busy&&<button className="cancel-analysis" type="button" onClick={cancel}>Stop waiting</button>}<p className="processing-note">Google Gemini receives the public video link and your brief. An analysis may count toward your API quota.</p>{connected===false&&<div className="setup-notice"><Info size={16}/><span>Connect a Gemini API key to analyze clips. Public videos can still play here.</span></div>}{error&&<div className="error-message" role="alert">{error}</div>}</form></div>
 <div className="listening-output">{id?<div className="youtube-listening-player"><>{active&&<iframe key={`${id}:${seek}`} title="YouTube beat player" src={`https://www.youtube.com/embed/${id}?start=${seek}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>}</><a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/>Open on YouTube</a>
 <div className="link-bookmark">
  {isSaved ? (
   <p role="status"><Check size={17}/>Saved to Favorites</p>
  ) : (
   <>
    <label>Bookmark name (optional)<input value={bookmarkLabel} maxLength={100} onChange={event => setBookmarkLabel(event.target.value)} placeholder="e.g. Late-night guitar beat"/></label>
    <button className="secondary-button" onClick={() => onSaveLink(url, bookmarkLabel)}><Bookmark size={16}/>Save this Beat</button>
   </>
  )}
 </div></div>:<div className="listen-placeholder"><Headphones size={38}/><h3>Listen closely to a beat.</h3><p>Paste a public YouTube link or pick a search result, then choose a clip to analyze.</p></div>}
 {busy&&<div className="analysis-progress" role="status"><AudioLines size={24}/><div>Listening to the selected clip<p>Gemini is looking for musical details you can replay.</p></div></div>}
 {currentMatches&&result&&<div className="analysis-result" aria-live="polite"><div className="brief-label">{result.analysis.audioAccessible?'AI LISTENING NOTES':'AUDIO UNAVAILABLE'}</div><h3>{result.analysis.summary}</h3><p className="analysis-scope">Analyzed range: {result.start}–{result.start+result.duration}  seconds, up to the end of the video</p>{result.analysis.observations.length>0&&<section><h4>What the model heard</h4>{result.analysis.observations.map((o,i)=><div key={i} className="audio-observation"><button onClick={()=>{const [m,s]=o.timestamp.split(':').map(Number);setSeek(m*60+s);}} aria-label={`Listen at ${o.timestamp}`}><Play size={12}/>{o.timestamp}</button><p>{o.detail}<small>Model confidence: {{low:'Low',medium:'Medium',high:'High'}[o.confidence]} · self-reported</small></p></div>)}</section>}{result.analysis.fit.length>0&&<section><h4>How it fits your idea</h4>{result.analysis.fit.map((f,i)=><div className="fit-item" key={i}><strong>{f.aspect}</strong><p>{f.assessment}</p><small>Audio cue: {f.evidence}</small></div>)}</section>}{result.analysis.suggestions.length>0&&<section><h4>Ideas to try</h4><ul>{result.analysis.suggestions.map((s,i)=><li key={i}>{s}</li>)}</ul></section>}<section className="analysis-limits"><h4>Analysis limitations</h4><ul>{result.analysis.limitations.map((s,i)=><li key={i}>{s}</li>)}</ul><p>Check the original video for licensing and any creator-provided tempo or key.</p></section></div>}
 </div></div>;
}
