export type License = 'nonprofit' | 'commercial' | 'free' | 'paid' | 'unknown';
export type Beat = { id: string; title: string; producer: string; artist: string; bpm: number | null; key: string | null; instruments: string[]; mood: string; license: License; evidence: string; description: string; demo?: boolean; savedFromLink?: boolean; thumbnail?: string; published?: string; };
export type Filters = { artist: string; min: string; max: string; key: string; instrument: string; license: string; complete: boolean; };
export const licenses: Record<License, string> = { nonprofit: 'Free for noncommercial use', commercial: 'Free for commercial use with conditions', free: 'Creator says all uses are free', paid: 'Paid license required', unknown: 'License unverified' };
export const demoBeats: Beat[] = [
 {id:'demo-1',title:'AFTER HOURS',producer:'NEON ARCHIVE',artist:'Travis Scott',bpm:140,key:'F# minor',instruments:['Synth'],mood:'Dark / Atmospheric',license:'nonprofit',evidence:'Free for non-profit use only. Purchase a lease for streaming platforms.',description:'A fictional atmospheric synth beat for exploring filters and licensing.'},
 {id:'demo-2',title:'COLD HEART',producer:'NIGHTSHIFT',artist:'Drake',bpm:92,key:'C minor',instruments:['Piano'],mood:'Melancholic / R&B',license:'commercial',evidence:'Free for commercial use up to 10,000 streams. Credit the producer.',description:'A fictional beat with sample license terms that require credit and limit streams.'},
 {id:'demo-3',title:'REDLINE',producer:'STATIC THEORY',artist:'Playboi Carti',bpm:150,key:'D minor',instruments:['Synth'],mood:'Rage / Energetic',license:'paid',evidence:'Purchase a license before releasing any song using this beat.',description:'A fictional beat with an example of a paid license.'},
 {id:'demo-4',title:'BLUE MEMORY',producer:'LOWLIGHT',artist:'Juice WRLD',bpm:160,key:'A minor',instruments:['Guitar'],mood:'Emotional / Melodic',license:'nonprofit',evidence:'Free for non-profit use only. Credit LOWLIGHT.',description:'A fictional melodic guitar beat for trying the instrument and tempo filters.'},
 {id:'demo-5',title:'OPEN CIRCUIT',producer:'SIGNAL LAB',artist:'J. Cole',bpm:88,key:'E minor',instruments:['Piano','Guitar'],mood:'Soulful / Boom bap',license:'free',evidence:'Free for commercial and non-commercial use. No credit or purchase required.',description:'A fictional beat with an example of a license that allows both commercial and noncommercial use.'},
 {id:'demo-6',title:'LOST FREQUENCY',producer:'VOID TAPES',artist:'Don Toliver',bpm:null,key:null,instruments:[],mood:'Spacey / Alternative',license:'unknown',evidence:'[FREE] Don Toliver type beat. Contact for details.',description:'A fictional beat with missing musical details and an unverified license.'}
].map(b=>({...b,demo:true})) as Beat[];
export function normalizeKey(value: string): string | null {
 const m=value.trim().match(/^([A-G])\s*([#♯b♭]?)\s*(major|minor|maj|min|m)?$/i); if(!m)return null;
 return `${m[1].toUpperCase()}${m[2].replace('♯','#').replace('♭','b')} ${/^(minor|min|m)$/i.test(m[3]||'')?'minor':'major'}`;
}
export function parseMetadata(title: string, description: string) {
 const text=title+'\n'+description;
 const bpmMatch=text.match(/\b(\d{2,3}(?:\.\d+)?)\s*BPM\b/i)||text.match(/\bBPM\s*[:=\-]?\s*(\d{2,3}(?:\.\d+)?)/i);
 const raw=bpmMatch?Number(bpmMatch[1]):null; const bpm=raw&&raw>=30&&raw<=300?raw:null;
 const km=text.match(/\bkey\s*[:=\-]?\s*([A-G]\s*[#♯b♭]?\s*(?:major|minor|maj|min|m)?)(?=\s|$|[,|])/i)||text.match(/\b([A-G][#♯b♭]?\s*(?:major|minor))\b/i);
 const key=km?normalizeKey(km[1]):null;
 const instruments=['Piano','Guitar','Synth','Strings','Flute','Brass'].filter(i=>new RegExp('\\b'+(i==='Synth'?'synth(?:esizer)?':i)+'\\b','i').test(text));
 const lines=description.split(/\n|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
 const evidenceLines=lines.filter(s=>/free|profit|commercial|licen[cs]e|lease|credit|purchase|monetiz|rights/i.test(s));
 const evidence=evidenceLines.join('\n') || ( /\bfree\b/i.test(title) ? title : 'No clear license statement was found.');
 const terms=evidenceLines.join(' ');
 const non=/free\s+(?:for\s+)?(?:non[- ]?profit|non[- ]?commercial)|non[- ]?profit\s+(?:use\s+)?only/i.test(terms);
 const commercial=/free\s+(?:for\s+)?commercial(?:\s+use)?|commercial\s+use\s+(?:is\s+)?free/i.test(terms);
 const both=/free\s+for\s+(?:commercial\s+and\s+non[- ]?commercial|non[- ]?commercial\s+and\s+commercial)\s+use/i.test(terms);
 const restriction=/not\s+(?:free\s+)?for\s+commercial|no\s+commercial|commercial.*(?:requires?\s+(?:a\s+)?(?:licen[cs]e|purchase)|must\s+(?:buy|purchase))|purchase.*before\s+(?:releasing|commercial)/i.test(terms);
 const negation=/not\s+free|isn['’]?t\s+free/i.test(terms);
 let license:License='unknown';
 if((commercial||both)&&(non||restriction||negation))license='unknown';
 else if(both)license='free'; else if(commercial&&!negation)license='commercial'; else if(non&&!negation)license='nonprofit';
 else if(/purchase\s+(?:a\s+)?(?:licen[cs]e|lease)|buy\s+(?:a\s+)?(?:licen[cs]e|lease)/i.test(terms))license='paid';
 return {bpm,key,instruments,license,evidence};
}
export function filterBeats(beats:Beat[], f:Filters) {
 return beats.filter(b=>{
 const text=`${b.title} ${b.artist} ${b.description}`.toLowerCase();
 return (!f.artist||f.artist.toLowerCase().split(/\s+/).every(w=>text.includes(w)))&&(!f.min||(b.bpm!==null&&b.bpm>=Number(f.min)))&&(!f.max||(b.bpm!==null&&b.bpm<=Number(f.max)))&&(!f.key||b.key===f.key)&&(!f.instrument||b.instruments.includes(f.instrument))&&(!f.license||b.license===f.license||(f.license==='commercial'&&b.license==='free'))&&(!f.complete||(b.bpm!==null&&b.key!==null));
 });
}


// Earlier versions stored their own labels alongside personal bookmark names
// and creator metadata. Refresh only the labels the app generated.
const previousLinkTitle = 'YouTube \u4f34\u594f \u00b7 ';
const previousNoLicense = '\u672a\u627e\u5230\u660e\u786e\u6388\u6743\u58f0\u660e\u3002';

export function localizeSavedBeat(beat: Beat): Beat {
  if (beat.demo) return demoBeats.find(demo => demo.id === beat.id) ?? beat;

  if (beat.savedFromLink) {
    return {
      ...beat,
      title: beat.title === previousLinkTitle + beat.id ? 'YouTube beat · ' + beat.id : beat.title,
      producer: 'Saved from a YouTube link',
      evidence: 'Check the original video for the full usage terms.',
    };
  }

  return beat.evidence === previousNoLicense
    ? { ...beat, evidence: 'No clear license statement was found.' }
    : beat;
}
