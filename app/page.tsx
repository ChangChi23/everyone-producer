'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioLines, MessageCircle, Search, SlidersHorizontal, Bookmark, Play, X, RotateCcw, ChevronDown, ExternalLink, Check, Headphones, Radio, Info, Disc3 } from 'lucide-react';
import { ProducerStudio } from '../components/producer-studio';
import { youtubeId, type ProducerPlan } from '../lib/producer-contract';
import { Beat, Filters, demoBeats, filterBeats, licenses, localizeSavedBeat } from '../lib/beats';
import { beatSearchQuery, youtubeSearchUrl } from '../lib/youtube-search';
const empty:Filters={artist:'',min:'',max:'',key:'',instrument:'',license:'',complete:false};
const keys=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B','Db','Eb','Gb','Ab','Bb'].flatMap(n=>[n+' minor',n+' major']);
function showSection(selector: string) {
 const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelector(selector)?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
}

export default function Home(){
 const [mode,setMode]=useState<'demo'|'live'>('demo'); const [tab,setTab]=useState('discover');
 const [form,setForm]=useState<Filters>(empty); const [applied,setApplied]=useState<Filters>(empty);
 const [beats,setBeats]=useState<Beat[]>(demoBeats); const [saved,setSaved]=useState<Beat[]>([]);
 const [ready,setReady]=useState(false); const [loading,setLoading]=useState(false); const [error,setError]=useState('');
 const [formError, setFormError] = useState('');
 const [searchRevision, setSearchRevision] = useState(0);
 const resultsHeading = useRef<HTMLHeadingElement>(null);
 const [selected,setSelected]=useState<Beat|null>(null); const [guide,setGuide]=useState(false); const [sort,setSort]=useState('relevance');
 const [analysisTarget,setAnalysisTarget]=useState<{url:string;revision:number}|null>(null); const [exclusions,setExclusions]=useState<string[]>([]); const [searchContext,setSearchContext]=useState('');
 const [searchQuery, setSearchQuery] = useState('');
 const [activeDirection, setActiveDirection] = useState<{ query: string; artist: string } | null>(null);
 const [toast,setToast]=useState(''); const [savedQuery,setSavedQuery]=useState(''); const [tags,setTags]=useState<Record<string,string>>({});
 const dialog=useRef<HTMLDialogElement>(null); const help=useRef<HTMLDialogElement>(null);
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem('ep-saved')||'[]'); if(Array.isArray(raw))setSaved(raw.filter(b=>b&&typeof b.id==='string'&&typeof b.title==='string'&&Array.isArray(b.instruments)&&b.license in licenses).map(localizeSavedBeat));const t=JSON.parse(localStorage.getItem('ep-tags')||'{}');if(t&&typeof t==='object'&&!Array.isArray(t))setTags(t);}catch{} setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('ep-saved',JSON.stringify(saved));localStorage.setItem('ep-tags',JSON.stringify(tags));}catch{setToast('Your browser could not save your favorites. Check your storage settings.');}},[saved,tags,ready]);
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(t);}},[toast]);
 useEffect(()=>{if(selected)dialog.current?.showModal();else dialog.current?.close();},[selected]);
 useEffect(()=>{if(guide)help.current?.showModal();else help.current?.close();},[guide]);
 useEffect(() => {
  if (searchRevision === 0) return;
  resultsHeading.current?.focus({ preventScroll: true });
  showSection('#beat-search-results');
 }, [searchRevision]);
 const update=(field:keyof Filters,value:string|boolean)=>setForm(f=>({...f,[field]:value}));
 function resetSearchDirection() {
  setActiveDirection(null);
  setSearchQuery('');
  setSearchContext('');
  setExclusions([]);
 }
 function changeMode(value: 'demo' | 'live') {
  setMode(value);
  setError('');
  setFormError('');
  resetSearchDirection();
  setBeats(value === 'demo' ? demoBeats : []);
  setApplied(empty);
 }
 async function loadYouTube(query: string) {
  setSearchQuery(query);
  setLoading(true);
  setBeats([]);
  try {
   const response = await fetch('/api/search?' + new URLSearchParams({ q: query }));
   const body = await response.json() as { error?: string; beats: Beat[] };
   if (!response.ok) throw new Error(body.error || 'Search failed. Please try again.');
   setBeats(body.beats);
  } catch (error) {
   setError(error instanceof Error ? error.message : 'Search failed. Please try again.');
  } finally {
   setLoading(false);
  }
 }
 async function search(event: React.FormEvent) {
  event.preventDefault();
  if (loading) return;
  setError('');
  setFormError('');
  if ((form.min && (+form.min < 30 || +form.min > 300)) ||
      (form.max && (+form.max < 30 || +form.max > 300)) ||
      (form.min && form.max && +form.min > +form.max)) {
   setFormError('Enter a range between 30 and 300 BPM. The minimum must be at or below the maximum.');
   return;
  }
  if (mode === 'demo') {
   setApplied({ ...form });
   setBeats(demoBeats);
   setSearchRevision(revision => revision + 1);
   return;
  }
  const artist = form.artist.trim();
  const direction = activeDirection?.artist === artist ? activeDirection : null;
  if (!direction && artist.length < 2) {
   setFormError('Enter a reference artist or beat style to start searching.');
   return;
  }
  if (!direction) resetSearchDirection();
  const query = direction?.query ?? [artist, form.instrument].filter(Boolean).join(' ');
  setApplied({ ...form });
  setSearchRevision(revision => revision + 1);
  await loadYouTube(query);
 }
 async function searchPlan(query: string, plan: ProducerPlan, demo: boolean) {
  if (loading) return;
  setTab('discover');
  setError('');
  setFormError('');
  setForm(plan.filters);
  setApplied(plan.filters);
  setExclusions(plan.excludedInstruments);
  setSearchContext((demo ? 'Demo direction: ' : 'Creative direction: ') + plan.summary);
  setActiveDirection(demo ? null : { query, artist: plan.filters.artist.trim() });
  setSearchQuery('');
  showSection('.results-panel');
  if (demo) {
   setMode('demo');
   setBeats(demoBeats);
  } else {
   setMode('live');
   await loadYouTube(query);
  }
 }
 function openListening(url: string) {
  setSelected(null);
  setAnalysisTarget(target => ({ url, revision: (target?.revision ?? 0) + 1 }));
  showSection('#producer-studio');
 }
 function listenTo(beat: Beat) {
  openListening('https://www.youtube.com/watch?v=' + encodeURIComponent(beat.id));
 }
 function saveVideoLink(url: string, label: string) {
  const id = youtubeId(url);
  if (!id || saved.some(beat => beat.id === id)) return;
  const knownBeat = beats.find(beat => !beat.demo && beat.id === id);
  const beat: Beat = knownBeat ?? {
   id,
   title: label.trim() || `YouTube beat · ${id}`,
   producer: 'Saved from a YouTube link',
   artist: '',
   bpm: null,
   key: null,
   instruments: [],
   mood: '',
   license: 'unknown',
   evidence: 'Check the original video for the full usage terms.',
   description: '',
   savedFromLink: true,
  };
  setSaved(current => current.some(item => item.id === id) ? current : [beat, ...current]);
  setToast('Saved to Favorites');
 }
 function toggleSave(beat:Beat){const exists=saved.some(b=>b.id===beat.id);setSaved(s=>exists?s.filter(b=>b.id!==beat.id):[beat,...s]);setToast(exists?'Removed from Favorites':'Saved to Favorites');}
 const results=(tab==='saved'?saved.filter(b=>(b.title+' '+b.artist+' '+(tags[b.id]||'')).toLowerCase().includes(savedQuery.toLowerCase())):filterBeats(beats,mode==='live'?{...applied,artist:''}:applied).filter(b=>!b.instruments.some(i=>exclusions.includes(i)))).slice().sort((a,b)=>sort==='bpm'?(a.bpm??999)-(b.bpm??999):0);
 const filterCount=Object.values(applied).filter(Boolean).length + exclusions.length;
 const manualQuery = [form.artist.trim(), form.instrument].filter(Boolean).join(' ');
 const externalQuery = searchQuery || (form.artist.trim().length >= 2 ? manualQuery : '');
 const fallbackUrl = externalQuery ? youtubeSearchUrl(beatSearchQuery(externalQuery)) : '';
 function preset(artist:string){resetSearchDirection();setForm({...empty,artist});setMode('demo');setBeats(demoBeats);setApplied({...empty,artist});setError('');setFormError('');setTab('discover');}
 return <div className="app-shell">
  <header className="header"><a href="/" className="brand" aria-label="everyone producer home"><span className="brand-icon"><AudioLines size={24}/></span><span>everyone<span className="brand-light">producer</span><i>YOUR SOUND. YOUR RULES.</i></span></a><nav aria-label="Main navigation"><button className={tab==='discover'?'nav-active':''} onClick={()=>setTab('discover')}>Discover</button><button className={tab==='saved'?'nav-active':''} onClick={()=>{setTab('saved');showSection('.results-panel');}}>Favorites <span className="count">{saved.length}</span></button><button onClick={()=>setGuide(true)}>Guide</button></nav><div className="header-note"><span className="status-dot"/> INDEPENDENT BY DESIGN</div></header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> THE PRODUCER EXPERIENCE, FOR EVERYONE</div><h1>Your idea.<br/>Your sound.<span> Your stage.</span></h1><p>Start with the track you want to make.<br/>Explore beats that fit your sound.</p><div className="hero-bottom"><span><Headphones size={17}/> For independent artists</span><span className="hero-divider"/> SEARCH WITH INTENTION</div></div><div className="sonic-art" aria-hidden="true"><div className="art-grid"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="record"><div className="record-center"><AudioLines size={40}/></div></div><div className="art-caption">EVERYONE<br/><strong>IS A PRODUCER.</strong></div><div className="waveform">{Array.from({length:48},(_,i)=><i key={i} style={{height:(9+Math.abs(Math.sin(i*1.8)*Math.cos(i*.28))*65).toFixed(2)+'px'}}/>)}</div><div className="art-coordinate">EP / SOUND EXPLORATION SYSTEM</div></div></section>
   <ProducerStudio onSearch={searchPlan} searching={loading} seedUrl={analysisTarget} savedIds={saved.map(beat => beat.id)} onSaveLink={saveVideoLink}/>
   <section className="workspace" aria-label="Beat search workspace">
    <aside className="filters"><div className="panel-heading"><h2><SlidersHorizontal size={18}/> Shape your search</h2><button aria-label="Reset filters" title="Reset filters" className="icon-button" onClick={()=>{setForm(empty);setApplied(empty);resetSearchDirection();setError('');setFormError('');}}><RotateCcw size={16}/></button></div>
     <form onSubmit={search} onChange={()=>setFormError('')}><label>Reference artist or style<input maxLength={100} value={form.artist} onChange={e=>update('artist',e.target.value)} placeholder="e.g. Travis Scott or Drake"/></label><div className="quick-artists">{['Travis Scott','Drake','Juice WRLD'].map(a=><button type="button" key={a} onClick={()=>update('artist',a)}>{a}</button>)}</div>
      <fieldset><legend>Tempo (BPM)</legend><div className="bpm-inputs"><input type="number" min="30" max="300" placeholder="Min" aria-label="Minimum BPM" value={form.min} onChange={e=>update('min',e.target.value)}/><span>—</span><input type="number" min="30" max="300" placeholder="Max" aria-label="Maximum BPM" value={form.max} onChange={e=>update('max',e.target.value)}/></div><div className="tempo-presets">{[['Slow','60','90'],['Mid','90','120'],['Fast','120','180']].map(([label,min,max])=><button type="button" className={form.min===min&&form.max===max?'chosen':''} key={label} onClick={()=>setForm(f=>({...f,min,max}))}>{label}</button>)}</div></fieldset>
      <label>Key<div className="select-wrap"><select value={form.key} onChange={e=>update('key',e.target.value)}><option value="">Any key</option>{keys.map(k=><option key={k}>{k}</option>)}</select><ChevronDown size={16}/></div></label>
      <label>Instrument<div className="select-wrap"><select value={form.instrument} onChange={e=>update('instrument',e.target.value)}><option value="">Any instrument</option>{[['Piano','Piano'],['Guitar','Guitar'],['Synth','Synth'],['Strings','Strings'],['Flute','Flute'],['Brass','Brass']].map(([v,l])=><option value={v} key={v}>{l}</option>)}</select><ChevronDown size={16}/></div></label>
      <label>Usage rights<div className="select-wrap"><select value={form.license} onChange={e=>update('license',e.target.value)}><option value="">Any license</option>{Object.entries(licenses).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select><ChevronDown size={16}/></div></label>
      <label className="checkbox-label"><input type="checkbox" checked={form.complete} onChange={e=>update('complete',e.target.checked)}/>Only show beats with a listed BPM and key</label>
      <button className="search-button" disabled={loading||tab==='saved'} type="submit" aria-controls="beat-search-results"><Search size={18}/>{loading?'Searching beats…':'Find Beats'}</button>
      {formError && <p className="error-message" role="alert">{formError}</p>}
      <p className="filter-note">Review the full license before releasing music.</p>
     </form><div className="sidebar-footer"><AudioLines size={20}/><div>Save a beat to revisit it later.</div></div>
    </aside>
    <section className="results-panel" id="beat-search-results" aria-labelledby="beat-search-heading"><div className="results-top"><div><div className="eyebrow small">{tab==='saved'?'YOUR PERSONAL CRATE':'FIND YOUR FREQUENCY'}</div><h2 id="beat-search-heading" ref={resultsHeading} tabIndex={-1}>{tab==='saved'?'Favorites':'Find your next beat'}<span className="title-period">.</span></h2></div>{tab==='discover'&&<div className="source-switch" aria-label="Result source"><button disabled={loading} aria-pressed={mode==='demo'} className={mode==='demo'?'active':''} onClick={()=>changeMode('demo')}>Demo Library</button><button disabled={loading} aria-pressed={mode==='live'} className={mode==='live'?'active':''} onClick={()=>changeMode('live')}><Radio size={14}/> YouTube</button></div>}</div>
     {tab==='discover'?<div className="source-notice"><Info size={16}/><span>{mode==='demo'?'Explore filtering and saving with fictional tracks. Switch to YouTube for live search.':'Beat details come from YouTube titles and descriptions. When a creator leaves out a detail, it appears as unknown.'}</span></div>:<div className="saved-search"><Search size={17}/><input value={savedQuery} onChange={e=>setSavedQuery(e.target.value)} placeholder="Search by title, artist, or tag" aria-label="Search Favorites"/></div>}
     {searchContext&&<div className="search-context"><MessageCircle size={16}/><span>{searchContext}<small>These results match the search text. Choose Analyze Beat on a real track to get audio observations.</small></span></div>}{error&&<div className="error-message" role="alert">{error}</div>}
     {tab === 'discover' && mode === 'live' && !loading && (error || results.length === 0) && fallbackUrl && (
      <div className="search-continuation">
       <a className="secondary-button" href={fallbackUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/>Search on YouTube</a>
       <button className="secondary-button" onClick={() => openListening('')}><Headphones size={16}/>Paste a video link to listen</button>
       <p>Pick a beat on YouTube, then paste the video link into the listening workspace. Filters apply to results inside this site.</p>
      </div>
     )}
     <div className="results-toolbar"><span aria-live="polite">{loading?'Loading YouTube results…':`${results.length} ${tab === 'saved' ? 'saved' : results.length === 1 ? 'result' : 'results'}`}{tab==='discover'&&filterCount>0&&<em> / {filterCount} {filterCount === 1 ? 'filter' : 'filters'}</em>}</span><div className="select-wrap sort"><select aria-label="Sort results" value={sort} onChange={e=>setSort(e.target.value)}><option value="relevance">{tab==='saved'?'Recently saved':'Relevance'}</option><option value="bpm">BPM: low to high</option></select><ChevronDown size={14}/></div></div>
     {loading?<div className="loading-state"><Disc3 size={40} className="spin"/><h3>Finding beats</h3><p>Looking up videos and reading the details provided by their creators.</p></div>:results.length?<div className="beat-grid">{results.map((beat,index)=><article className="beat-card" key={beat.id}><button className={`cover art-${index%6}`} aria-label={`View ${beat.title}`} onClick={()=>setSelected(beat)}>{beat.thumbnail&&!beat.demo?<img src={beat.thumbnail} alt=""/>:<><div className="cover-texture"/><div className="cover-disc"/><span className="cover-artist">{beat.savedFromLink ? 'SAVED FROM LINK' : beat.demo ? beat.artist.toUpperCase() + ' TYPE BEAT' : 'YOUTUBE VIDEO'}</span><span className="cover-title">{beat.title}</span><span className="cover-code">{beat.demo ? 'EP — ' + String(index+1).padStart(2,'0') + ' / DEMO' : 'YOUTUBE'}</span></>}<span className="preview-button">{beat.demo?<AudioLines size={22}/>:<Play size={20}/>}</span><span className="cover-source">{beat.demo?'Demo':'YOUTUBE'}</span></button><div className="card-body"><div className="card-title-row"><h3 title={beat.title}>{beat.title}</h3><button className={'icon-button save-button '+(saved.some(b=>b.id===beat.id)?'saved':'')} aria-label={`${saved.some(b=>b.id===beat.id)?'Remove from Favorites':'Save'} ${beat.title}`} onClick={()=>toggleSave(beat)}><Bookmark size={19} fill={saved.some(b=>b.id===beat.id)?'currentColor':'none'}/></button></div><p className="producer">{beat.producer}</p><div className="beat-stats"><span><b>{beat.bpm??'—'}</b> BPM</span><span><b>{beat.key??'Unknown key'}</b></span></div><div className="beat-tags">{(beat.instruments.length?beat.instruments:['Instruments unlisted']).map(t=><span key={t}>{t}</span>)}<span>{beat.demo ? beat.mood.split(' / ')[0] : beat.savedFromLink ? 'Saved link' : 'Video details'}</span></div><button className={'license license-'+beat.license} onClick={()=>setSelected(beat)}><span className="license-dot"/>{licenses[beat.license]}<Info size={13}/></button>{!beat.demo&&<button className="analyze-card-button" onClick={()=>listenTo(beat)}><Headphones size={15}/>Analyze Beat</button>}{tab==='saved'&&<label className="tag-input-label">My tags<input value={tags[beat.id]||''} maxLength={120} placeholder="e.g. next single, practice" onChange={e=>setTags(t=>({...t,[beat.id]:e.target.value}))}/></label>}</div></article>)}</div>:<div className="empty-state"><AudioLines size={40}/><h3>{tab==='saved'?'Your favorites':mode==='live'&&!error&&beats.length===0?'Start with a sound':'No matching beats'}</h3><p>{tab==='saved'?'Use the bookmark on a beat to save it and add your own tags.':mode==='live'?'Enter a reference artist or style to search. If you get no matches, try fewer filters.':'Try a wider BPM range or any key. Beats with unknown details are excluded by those filters.'}</p>{mode==='demo'&&tab==='discover'&&<button className="secondary-button" onClick={()=>{setForm(empty);setApplied(empty);}}>Clear filters</button>}</div>}
     {tab==='discover'&&mode==='demo'&&<div className="inspiration"><span>Try a reference artist</span><div>{['Travis Scott','Drake','J. Cole'].map(a=><button key={a} onClick={()=>preset(a)}>{a} type</button>)}</div></div>}
     <div className="results-footnote"><span>Check the source before releasing.</span><span>{mode==='demo'?'DEMO COLLECTION':'SOURCE: YOUTUBE'} / EVERYONE PRODUCER</span></div>
    </section>
   </section>
  </main>
  <footer><a className="footer-brand" href="/">everyone producer<span>A beat workspace for independent artists.</span></a><p>Built for the idea in your head.</p><button onClick={()=>setGuide(true)}>Data and licensing</button></footer>
  {toast&&<div className="toast" role="status"><Check size={17}/>{toast}</div>}
  <dialog ref={dialog} onCancel={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)setSelected(null);}} aria-labelledby="beat-dialog-title">{selected&&<div className="dialog-content"><button className="dialog-close icon-button" onClick={()=>setSelected(null)} aria-label="Close details"><X/></button><div className="eyebrow small">{selected.demo ? 'FICTIONAL DEMO TRACK' : selected.savedFromLink ? 'YOUTUBE / Saved link' : 'YOUTUBE / Video details'}</div><h2 id="beat-dialog-title">{selected.title}</h2><p className="muted">{selected.producer}</p>{selected.demo?<div className="demo-preview"><AudioLines size={45}/><p>This is a fictional demo track.<br/>Switch to YouTube to hear real beats.</p></div>:<iframe title={`${selected.title} on YouTube`} src={`https://www.youtube.com/embed/${encodeURIComponent(selected.id)}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>}<div className="detail-stats"><span><small>Tempo</small>{selected.bpm??'Unknown'} BPM</span><span><small>Key</small>{selected.key??'Unknown'}</span><span><small>Instruments</small>{selected.instruments.join(', ')||'Unknown'}</span></div><h3>Usage rights: {licenses[selected.license]}</h3><p className="muted">This label summarizes the terms found in the video description. Check the original terms and links before release.</p><blockquote>{selected.evidence}</blockquote>{selected.description && <details><summary>Read the full description</summary><p className="full-description">{selected.description}</p></details>}{!selected.demo&&<button className="analyze-card-button" onClick={()=>listenTo(selected)}><Headphones size={17}/>Analyze this beat for my idea</button>}<div className="dialog-actions"><button className="search-button" onClick={()=>toggleSave(selected)}><Bookmark size={17}/>{saved.some(b=>b.id===selected.id)?'Remove from Favorites':'Save this Beat'}</button>{!selected.demo&&<a className="secondary-button" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/watch?v=${encodeURIComponent(selected.id)}`}><ExternalLink size={16}/>View on YouTube</a>}</div></div>}</dialog>
  <dialog ref={help} onCancel={()=>setGuide(false)} onClick={e=>{if(e.target===e.currentTarget)setGuide(false);}} aria-labelledby="guide-title"><div className="dialog-content guide"><button className="dialog-close icon-button" onClick={()=>setGuide(false)} aria-label="Close guide"><X/></button><div className="eyebrow small">EVERYONE DESERVES A PRODUCER</div><h2 id="guide-title">Find a beat for your idea.</h2><p>Use everyone producer to narrow down your search before you listen.</p><h3>Explore ideas and analyze audio</h3><p>In Develop an Idea, describe your track and refine the suggested searches in the same conversation. In Listen &amp; Analyze, paste a public YouTube link and select 30–90 seconds. A Gemini API key enables clip analysis. Gemini reads the link directly and returns observations you can check against the original audio.</p><h3>Shape your search</h3><p>Enter a reference artist or style, then filter by BPM, key, instruments, or usage rights. Tempo and key come from the creator text. The tempo filter uses the listed BPM exactly.</p><h3>Demo and YouTube results</h3><p>The Demo Library contains fictional tracks for exploring the filters. YouTube mode checks up to 50 videos per search before applying your filters. Live search requires a YouTube Data API key.</p><h3>Check usage rights</h3><p>A title that says “free” tells you little about commercial rights. Read the creator’s original terms. Missing or conflicting claims appear as unverified. Even when a creator says both commercial and noncommercial use are free, credit or other conditions may apply.</p><h3>Save your finds</h3><p>Your favorites are saved in this browser. Open Favorites to add tags and search your collection. Clearing browser data removes your saved tracks.</p></div></dialog>
 </div>;
}
