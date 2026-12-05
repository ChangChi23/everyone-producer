import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMetadata, filterBeats, demoBeats, normalizeKey, localizeSavedBeat } from '../lib/beats.ts';
const empty={artist:'',min:'',max:'',key:'',instrument:'',license:'',complete:false};
test('extracts BPM, key and instruments from actual metadata patterns',()=>{const b=parseMetadata('Dark guitar type beat | 140 BPM','Key: F# minor\nFree for non-profit use only.');assert.equal(b.bpm,140);assert.equal(b.key,'F# minor');assert.deepEqual(b.instruments,['Guitar']);assert.equal(b.license,'nonprofit');});
test('missing music metadata stays unknown',()=>{const b=parseMetadata('[FREE] Type Beat','Contact for details');assert.equal(b.bpm,null);assert.equal(b.key,null);assert.equal(b.license,'unknown');});
test('commercial claims preserve conditions and evidence',()=>{const b=parseMetadata('beat','Free for commercial use up to 10,000 streams. Credit the producer.');assert.equal(b.license,'commercial');assert.match(b.evidence,/10,000/);assert.match(b.evidence,/Credit/);});
test('conflicting usage statements cannot become free commercial',()=>{const b=parseMetadata('beat','Free for commercial use. Non-profit use only.');assert.equal(b.license,'unknown');});
test('negated free statements are not interpreted as free',()=>{assert.notEqual(parseMetadata('beat','This is not free for commercial use.').license,'commercial');});
test('explicit both-use free claim is distinguished from FREE title',()=>{assert.equal(parseMetadata('beat','Free for commercial and non-commercial use. Credit required.').license,'free');});
test('key normalization and invalid BPM',()=>{assert.equal(normalizeKey('f♯ min'),'F# minor');assert.equal(parseMetadata('999 BPM','').bpm,null);assert.equal(parseMetadata('','BPM: 90\nKey: Am').key,'A minor');});
test('filters exclude unknown metadata and respect all requirements',()=>{assert.equal(filterBeats(demoBeats,{...empty,min:'130',max:'145',key:'F# minor',instrument:'Synth'}).length,1);assert.equal(filterBeats(demoBeats,{...empty,complete:true}).length,5);assert.equal(filterBeats(demoBeats,{...empty,license:'unknown'}).length,1);assert.equal(filterBeats(demoBeats,{...empty,artist:'Juice WRLD'}).length,1);});
test('free commercial filter also accepts explicit both-use free claims',()=>{const results=filterBeats(demoBeats,{...empty,license:'commercial'});assert.deepEqual(results.map(b=>b.id),['demo-2','demo-5']);});


test('saved beats refresh old app labels and preserve a personal title and video evidence', () => {
  const demo = { ...demoBeats[0], description: '旧的演示说明' };
  assert.equal(localizeSavedBeat(demo).description, demoBeats[0].description);

  const link = { ...demoBeats[0], demo: false, savedFromLink: true, id: 'abcdefghijk', title: 'YouTube 伴奏 · abcdefghijk' };
  assert.equal(localizeSavedBeat(link).title, 'YouTube beat · abcdefghijk');
  assert.equal(localizeSavedBeat({ ...link, title: '我的创作素材' }).title, '我的创作素材');

  const video = { ...link, savedFromLink: false, evidence: '原始授权声明' };
  assert.equal(localizeSavedBeat(video).evidence, video.evidence);
});
