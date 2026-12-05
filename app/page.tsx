'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioLines, MessageCircle, Search, SlidersHorizontal, Bookmark, Play, X, RotateCcw, ChevronDown, ExternalLink, Check, Headphones, Radio, Info, Disc3 } from 'lucide-react';
import { ProducerStudio } from '../components/producer-studio';
import { youtubeId, type ProducerPlan } from '../lib/producer-contract';
import { Beat, Filters, demoBeats, filterBeats, licenses } from '../lib/beats';
import { beatSearchQuery, youtubeSearchUrl } from '../lib/youtube-search';
const empty:Filters={artist:'',min:'',max:'',key:'',instrument:'',license:'',complete:false};
const keys=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B','Db','Eb','Gb','Ab','Bb'].flatMap(n=>[n+' minor',n+' major']);
export default function Home(){
 const [mode,setMode]=useState<'demo'|'live'>('demo'); const [tab,setTab]=useState('discover');
 const [form,setForm]=useState<Filters>(empty); const [applied,setApplied]=useState<Filters>(empty);
 const [beats,setBeats]=useState<Beat[]>(demoBeats); const [saved,setSaved]=useState<Beat[]>([]);
 const [ready,setReady]=useState(false); const [loading,setLoading]=useState(false); const [error,setError]=useState('');
 const [selected,setSelected]=useState<Beat|null>(null); const [guide,setGuide]=useState(false); const [sort,setSort]=useState('relevance');
 const [analysisTarget,setAnalysisTarget]=useState<{url:string;revision:number}|null>(null); const [exclusions,setExclusions]=useState<string[]>([]); const [searchContext,setSearchContext]=useState('');
 const [searchQuery, setSearchQuery] = useState('');
 const [activeDirection, setActiveDirection] = useState<{ query: string; artist: string } | null>(null);
 const [toast,setToast]=useState(''); const [savedQuery,setSavedQuery]=useState(''); const [tags,setTags]=useState<Record<string,string>>({});
 const dialog=useRef<HTMLDialogElement>(null); const help=useRef<HTMLDialogElement>(null);
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem('ep-saved')||'[]'); if(Array.isArray(raw))setSaved(raw.filter(b=>b&&typeof b.id==='string'&&typeof b.title==='string'&&Array.isArray(b.instruments)&&b.license in licenses));const t=JSON.parse(localStorage.getItem('ep-tags')||'{}');if(t&&typeof t==='object'&&!Array.isArray(t))setTags(t);}catch{} setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('ep-saved',JSON.stringify(saved));localStorage.setItem('ep-tags',JSON.stringify(tags));}catch{setToast('浏览器无法保存收藏，请检查存储设置。');}},[saved,tags,ready]);
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(t);}},[toast]);
 useEffect(()=>{if(selected)dialog.current?.showModal();else dialog.current?.close();},[selected]);
 useEffect(()=>{if(guide)help.current?.showModal();else help.current?.close();},[guide]);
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
   if (!response.ok) throw new Error(body.error || '搜索失败，请重试。');
   setBeats(body.beats);
  } catch (error) {
   setError(error instanceof Error ? error.message : '搜索失败，请重试。');
  } finally {
   setLoading(false);
  }
 }
 async function search(event: React.FormEvent) {
  event.preventDefault();
  if (loading) return;
  setError('');
  if ((form.min && (+form.min < 30 || +form.min > 300)) ||
      (form.max && (+form.max < 30 || +form.max > 300)) ||
      (form.min && form.max && +form.min > +form.max)) {
   setError('BPM 范围应为 30–300，最低值不能高于最高值。');
   return;
  }
  if (mode === 'demo') {
   setApplied({ ...form });
   setBeats(demoBeats);
   return;
  }
  const artist = form.artist.trim();
  const direction = activeDirection?.artist === artist ? activeDirection : null;
  if (!direction && artist.length < 2) {
   setError('请输入参考歌手或 type 关键词，再开始搜索。');
   return;
  }
  if (!direction) resetSearchDirection();
  const query = direction?.query ?? [artist, form.instrument].filter(Boolean).join(' ');
  setApplied({ ...form });
  await loadYouTube(query);
 }
 async function searchPlan(query: string, plan: ProducerPlan, demo: boolean) {
  if (loading) return;
  setTab('discover');
  setError('');
  setForm(plan.filters);
  setApplied(plan.filters);
  setExclusions(plan.excludedInstruments);
  setSearchContext((demo ? '演示方向：' : '创作方向：') + plan.summary);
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
 function showSection(selector: string) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector(selector)?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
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
   title: label.trim() || `YouTube 伴奏 · ${id}`,
   producer: '从 YouTube 链接收藏',
   artist: '',
   bpm: null,
   key: null,
   instruments: [],
   mood: '',
   license: 'unknown',
   evidence: '请查看原视频的完整使用条款。',
   description: '',
   savedFromLink: true,
  };
  setSaved(current => current.some(item => item.id === id) ? current : [beat, ...current]);
  setToast('已保存到我的收藏');
 }
 function toggleSave(beat:Beat){const exists=saved.some(b=>b.id===beat.id);setSaved(s=>exists?s.filter(b=>b.id!==beat.id):[beat,...s]);setToast(exists?'已移出收藏':'已保存到我的收藏');}
 const results=(tab==='saved'?saved.filter(b=>(b.title+' '+b.artist+' '+(tags[b.id]||'')).toLowerCase().includes(savedQuery.toLowerCase())):filterBeats(beats,mode==='live'?{...applied,artist:''}:applied).filter(b=>!b.instruments.some(i=>exclusions.includes(i)))).slice().sort((a,b)=>sort==='bpm'?(a.bpm??999)-(b.bpm??999):0);
 const filterCount=Object.values(applied).filter(Boolean).length + exclusions.length;
 const manualQuery = [form.artist.trim(), form.instrument].filter(Boolean).join(' ');
 const externalQuery = searchQuery || (form.artist.trim().length >= 2 ? manualQuery : '');
 const fallbackUrl = externalQuery ? youtubeSearchUrl(beatSearchQuery(externalQuery)) : '';
 function preset(artist:string){resetSearchDirection();setForm({...empty,artist});setMode('demo');setBeats(demoBeats);setApplied({...empty,artist});setError('');setTab('discover');}
 return <div className="app-shell">
  <header className="header"><a href="/" className="brand" aria-label="everyone producer 首页"><span className="brand-icon"><AudioLines size={24}/></span><span>everyone<span className="brand-light">producer</span><i>YOUR SOUND. YOUR RULES.</i></span></a><nav aria-label="主导航"><button className={tab==='discover'?'nav-active':''} onClick={()=>setTab('discover')}>发现伴奏</button><button className={tab==='saved'?'nav-active':''} onClick={()=>{setTab('saved');showSection('.results-panel');}}>我的收藏 <span className="count">{saved.length}</span></button><button onClick={()=>setGuide(true)}>使用指南</button></nav><div className="header-note"><span className="status-dot"/> INDEPENDENT BY DESIGN</div></header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> THE PRODUCER EXPERIENCE, FOR EVERYONE</div><h1>你的想法。<br/>你的声音。<span>你的主场。</span></h1><p>不用再盲目寻找 type beat。<br/>先定义你想要的声音，让合适的伴奏找到你。</p><div className="hero-bottom"><span><Headphones size={17}/> 为独立音乐人而生</span><span className="hero-divider"/> SEARCH WITH INTENTION</div></div><div className="sonic-art" aria-hidden="true"><div className="art-grid"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="record"><div className="record-center"><AudioLines size={40}/></div></div><div className="art-caption">EVERYONE<br/><strong>IS A PRODUCER.</strong></div><div className="waveform">{Array.from({length:48},(_,i)=><i key={i} style={{height:(9+Math.abs(Math.sin(i*1.8)*Math.cos(i*.28))*65).toFixed(2)+'px'}}/>)}</div><div className="art-coordinate">EP / SOUND EXPLORATION SYSTEM</div></div></section>
   <ProducerStudio onSearch={searchPlan} searching={loading} seedUrl={analysisTarget} savedIds={saved.map(beat => beat.id)} onSaveLink={saveVideoLink}/>
   <section className="workspace" aria-label="伴奏工作台">
    <aside className="filters"><div className="panel-heading"><h2><SlidersHorizontal size={18}/> 定义你的声音</h2><button aria-label="重置筛选" title="重置筛选" className="icon-button" onClick={()=>{setForm(empty);setApplied(empty);resetSearchDirection();setError('');}}><RotateCcw size={16}/></button></div>
     <form onSubmit={search}><label>参考歌手 / TYPE<input maxLength={100} value={form.artist} onChange={e=>update('artist',e.target.value)} placeholder="例如 Travis Scott, Drake"/></label><div className="quick-artists">{['Travis Scott','Drake','Juice WRLD'].map(a=><button type="button" key={a} onClick={()=>update('artist',a)}>{a}</button>)}</div>
      <fieldset><legend>速度 / BPM</legend><div className="bpm-inputs"><input type="number" min="30" max="300" placeholder="最低" aria-label="最低 BPM" value={form.min} onChange={e=>update('min',e.target.value)}/><span>—</span><input type="number" min="30" max="300" placeholder="最高" aria-label="最高 BPM" value={form.max} onChange={e=>update('max',e.target.value)}/></div><div className="tempo-presets">{[['慢速','60','90'],['中速','90','120'],['快速','120','180']].map(([label,min,max])=><button type="button" className={form.min===min&&form.max===max?'chosen':''} key={label} onClick={()=>setForm(f=>({...f,min,max}))}>{label}</button>)}</div></fieldset>
      <label>调性 / KEY<div className="select-wrap"><select value={form.key} onChange={e=>update('key',e.target.value)}><option value="">不限调性</option>{keys.map(k=><option key={k}>{k}</option>)}</select><ChevronDown size={16}/></div></label>
      <label>乐器 / INSTRUMENT<div className="select-wrap"><select value={form.instrument} onChange={e=>update('instrument',e.target.value)}><option value="">不限乐器</option>{[['Piano','钢琴 Piano'],['Guitar','吉他 Guitar'],['Synth','合成器 Synth'],['Strings','弦乐 Strings'],['Flute','长笛 Flute'],['Brass','铜管 Brass']].map(([v,l])=><option value={v} key={v}>{l}</option>)}</select><ChevronDown size={16}/></div></label>
      <label>使用授权 / LICENSE<div className="select-wrap"><select value={form.license} onChange={e=>update('license',e.target.value)}><option value="">全部授权类型</option>{Object.entries(licenses).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select><ChevronDown size={16}/></div></label>
      <label className="checkbox-label"><input type="checkbox" checked={form.complete} onChange={e=>update('complete',e.target.checked)}/>仅显示已标注 BPM 和 Key 的结果</label>
      <button className="search-button" disabled={loading||tab==='saved'} type="submit"><Search size={18}/>{loading?'正在寻找声音…':'寻找我的 Beat'}</button>
      <p className="filter-note">授权依据作者文字声明；试听和发行前，请核对完整使用条款。</p>
     </form><div className="sidebar-footer"><AudioLines size={20}/><div>不是更多选择。<br/><strong>是更适合你的选择。</strong></div></div>
    </aside>
    <section className="results-panel"><div className="results-top"><div><div className="eyebrow small">{tab==='saved'?'YOUR PERSONAL CRATE':'FIND YOUR FREQUENCY'}</div><h2>{tab==='saved'?'我的收藏':'探索你的下一首'}<span className="title-period">.</span></h2></div>{tab==='discover'&&<div className="source-switch" aria-label="数据来源"><button disabled={loading} aria-pressed={mode==='demo'} className={mode==='demo'?'active':''} onClick={()=>changeMode('demo')}>演示曲库</button><button disabled={loading} aria-pressed={mode==='live'} className={mode==='live'?'active':''} onClick={()=>changeMode('live')}><Radio size={14}/> YouTube</button></div>}</div>
     {tab==='discover'?<div className="source-notice"><Info size={16}/><span>{mode==='demo'?'当前为虚构演示数据，用于体验筛选和收藏。切换 YouTube 可使用实时搜索。':'从 YouTube 候选视频的标题与描述提取信息。未标注的字段显示未知，不进行音频检测。'}</span></div>:<div className="saved-search"><Search size={17}/><input value={savedQuery} onChange={e=>setSavedQuery(e.target.value)} placeholder="搜索收藏标题、歌手或自定义标签" aria-label="搜索收藏"/></div>}
     {searchContext&&<div className="search-context"><MessageCircle size={16}/><span>{searchContext}<small>这里仍是文字匹配候选；点击真实曲目的「听音分析」再获取音频观察。</small></span></div>}{error&&<div className="error-message" role="alert">{error}</div>}
     {tab === 'discover' && mode === 'live' && !loading && (error || results.length === 0) && fallbackUrl && (
      <div className="search-continuation">
       <a className="secondary-button" href={fallbackUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/>在 YouTube 搜索</a>
       <button className="secondary-button" onClick={() => openListening('')}><Headphones size={16}/>粘贴视频链接试听</button>
       <p>可在 YouTube 挑一首伴奏，然后把视频链接贴回听音工作台。站内的筛选条件只适用于站内结果。</p>
      </div>
     )}
     <div className="results-toolbar"><span aria-live="polite">{loading?'正在读取 YouTube 视频信息…':`${results.length} 个${tab==='saved'?'收藏':'匹配结果'}`}{tab==='discover'&&filterCount>0&&<em> / 已应用 {filterCount} 项条件</em>}</span><div className="select-wrap sort"><select aria-label="排序方式" value={sort} onChange={e=>setSort(e.target.value)}><option value="relevance">{tab==='saved'?'最近收藏':'默认排序'}</option><option value="bpm">BPM 从低到高</option></select><ChevronDown size={14}/></div></div>
     {loading?<div className="loading-state"><Disc3 size={40} className="spin"/><h3>正在调到你的频率</h3><p>搜索候选伴奏，并读取作者标注的信息。</p></div>:results.length?<div className="beat-grid">{results.map((beat,index)=><article className="beat-card" key={beat.id}><button className={`cover art-${index%6}`} aria-label={`查看 ${beat.title}`} onClick={()=>setSelected(beat)}>{beat.thumbnail&&!beat.demo?<img src={beat.thumbnail} alt=""/>:<><div className="cover-texture"/><div className="cover-disc"/><span className="cover-artist">{beat.savedFromLink ? 'SAVED FROM LINK' : beat.demo ? beat.artist.toUpperCase() + ' TYPE BEAT' : 'YOUTUBE VIDEO'}</span><span className="cover-title">{beat.title}</span><span className="cover-code">{beat.demo ? 'EP — ' + String(index+1).padStart(2,'0') + ' / DEMO' : 'YOUTUBE'}</span></>}<span className="preview-button">{beat.demo?<AudioLines size={22}/>:<Play size={20}/>}</span><span className="cover-source">{beat.demo?'示例':'YOUTUBE'}</span></button><div className="card-body"><div className="card-title-row"><h3 title={beat.title}>{beat.title}</h3><button className={'icon-button save-button '+(saved.some(b=>b.id===beat.id)?'saved':'')} aria-label={`${saved.some(b=>b.id===beat.id)?'取消收藏':'收藏'} ${beat.title}`} onClick={()=>toggleSave(beat)}><Bookmark size={19} fill={saved.some(b=>b.id===beat.id)?'currentColor':'none'}/></button></div><p className="producer">{beat.producer}</p><div className="beat-stats"><span><b>{beat.bpm??'—'}</b> BPM</span><span><b>{beat.key??'未知调性'}</b></span></div><div className="beat-tags">{(beat.instruments.length?beat.instruments:['乐器未标注']).map(t=><span key={t}>{t}</span>)}<span>{beat.demo ? beat.mood.split(' / ')[0] : beat.savedFromLink ? '链接收藏' : '视频资料'}</span></div><button className={'license license-'+beat.license} onClick={()=>setSelected(beat)}><span className="license-dot"/>{licenses[beat.license]}<Info size={13}/></button>{!beat.demo&&<button className="analyze-card-button" onClick={()=>listenTo(beat)}><Headphones size={15}/>听音分析</button>}{tab==='saved'&&<label className="tag-input-label">我的标签<input value={tags[beat.id]||''} maxLength={120} placeholder="例如：下首单曲、练习" onChange={e=>setTags(t=>({...t,[beat.id]:e.target.value}))}/></label>}</div></article>)}</div>:<div className="empty-state"><AudioLines size={40}/><h3>{tab==='saved'?'你的声音收藏夹':mode==='live'&&!error&&beats.length===0?'从一个想法开始':'暂时没有匹配的伴奏'}</h3><p>{tab==='saved'?'点击伴奏卡片上的收藏图标，保存灵感和自定义标签。':mode==='live'?'在左侧输入参考歌手与条件，开始搜索。也可以减少条件，再试一次。':'试试放宽 BPM 或调性限制。没有标注的数据不会被当成匹配。'}</p>{mode==='demo'&&tab==='discover'&&<button className="secondary-button" onClick={()=>{setForm(empty);setApplied(empty);}}>清除筛选</button>}</div>}
     {tab==='discover'&&mode==='demo'&&<div className="inspiration"><span>还没有方向？从一种声音开始</span><div>{['Travis Scott','Drake','J. Cole'].map(a=><button key={a} onClick={()=>preset(a)}>{a} type</button>)}</div></div>}
     <div className="results-footnote"><span>信息透明，创作自由。</span><span>{mode==='demo'?'DEMO COLLECTION':'SOURCE: YOUTUBE'} / EVERYONE PRODUCER</span></div>
    </section>
   </section>
  </main>
  <footer><a className="footer-brand" href="/">everyone producer<span>让每个音乐人，都有制作人的体验。</span></a><p>Built for the idea in your head.</p><button onClick={()=>setGuide(true)}>关于数据与授权</button></footer>
  {toast&&<div className="toast" role="status"><Check size={17}/>{toast}</div>}
  <dialog ref={dialog} onCancel={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)setSelected(null);}} aria-labelledby="beat-dialog-title">{selected&&<div className="dialog-content"><button className="dialog-close icon-button" onClick={()=>setSelected(null)} aria-label="关闭详情"><X/></button><div className="eyebrow small">{selected.demo ? 'DEMO TRACK / 虚构示例' : selected.savedFromLink ? 'YOUTUBE / 链接收藏' : 'YOUTUBE / 视频资料'}</div><h2 id="beat-dialog-title">{selected.title}</h2><p className="muted">{selected.producer}</p>{selected.demo?<div className="demo-preview"><AudioLines size={45}/><p>这是虚构的界面演示条目，没有真实音频。<br/>切换 YouTube 后，可在这里试听真实搜索结果。</p></div>:<iframe title={`${selected.title} YouTube 试听`} src={`https://www.youtube.com/embed/${encodeURIComponent(selected.id)}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>}<div className="detail-stats"><span><small>速度</small>{selected.bpm??'未知'} BPM</span><span><small>调性</small>{selected.key??'未知'}</span><span><small>乐器</small>{selected.instruments.join(', ')||'未知'}</span></div><h3>使用授权：{licenses[selected.license]}</h3><p className="muted">基于作者文字的初步分类，并非授权保证。完整条款与链接以视频描述为准。</p><blockquote>{selected.evidence}</blockquote>{selected.description && <details><summary>查看完整描述</summary><p className="full-description">{selected.description}</p></details>}{!selected.demo&&<button className="analyze-card-button" onClick={()=>listenTo(selected)}><Headphones size={17}/>结合我的创作想法，分析这首 Beat</button>}<div className="dialog-actions"><button className="search-button" onClick={()=>toggleSave(selected)}><Bookmark size={17}/>{saved.some(b=>b.id===selected.id)?'取消收藏':'收藏这个 Beat'}</button>{!selected.demo&&<a className="secondary-button" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/watch?v=${encodeURIComponent(selected.id)}`}><ExternalLink size={16}/>在 YouTube 查看</a>}</div></div>}</dialog>
  <dialog ref={help} onCancel={()=>setGuide(false)} onClick={e=>{if(e.target===e.currentTarget)setGuide(false);}} aria-labelledby="guide-title"><div className="dialog-content guide"><button className="dialog-close icon-button" onClick={()=>setGuide(false)} aria-label="关闭指南"><X/></button><div className="eyebrow small">EVERYONE DESERVES A PRODUCER</div><h2 id="guide-title">先有想法，再找声音。</h2><p>everyone producer 帮助独立音乐人，在试听之前先排除明显不合适的伴奏。</p><h3>聊创作与听音分析</h3><p>在「聊创作」里用自然语言描述目标，Gemini 会整理搜索方向，后续反馈会延续本次对话。在「听这首 Beat」中粘贴公开 YouTube 链接，指定 30–90 秒片段。Google Gemini 直接处理视频链接，本站不下载音频。只有成功返回音频证据后才展示听感建议；演示曲目不能被分析。模型建议可能有误，须对照原视频试听。</p><h3>定义你的声音</h3><p>输入参考歌手或 type，再选择 BPM、Key、乐器和授权偏好。BPM 与 Key 来自作者标注，不是自动音频检测；速度按标注值匹配，不自动换算半拍或双拍。</p><h3>两种数据来源</h3><p>演示曲库中的曲目均为虚构，不提供真实音频。YouTube 模式每次读取最多 50 个候选视频，再根据你的条件筛选，不代表全部 YouTube 结果。服务端需要配置 YOUTUBE_API_KEY。</p><h3>看清使用条件</h3><p>“免费”不等于免费商用。我们保留作者的声明原文；未写明、相互矛盾或无法解析的信息显示未确认。“作者声明完全免费”表示文本明确提及商业与非商业用途均免费，仍可能附带署名等条件。发布作品前请核对完整授权。</p><h3>留下灵感</h3><p>收藏保存在当前浏览器。进入“我的收藏”后可添加标签并搜索。清除浏览器数据会移除收藏，请不要把这里当作唯一备份。</p></div></dialog>
 </div>;
}
