import test from 'node:test';
import assert from 'node:assert/strict';
import { youtubeId, analysisRequestSchema, validateAnalysis, planRequestSchema } from '../lib/producer-contract.ts';
import { requestModel, modelText, ProducerError } from '../lib/gemini.ts';
import { makePlan, analyzeBeat } from '../lib/producer-service.ts';
import { readBody } from '../lib/producer-http.ts';
const id='abcdefghijk';
const env={GEMINI_API_KEY:'test-fixture-key'};
const plan={summary:'轻松的吉他旋律说唱',preferences:['吉他'],avoid:['钢琴'],question:'',queries:['guitar melodic type beat'],filters:{artist:'',min:'',max:'',key:'',instrument:'Guitar',license:'',complete:false},excludedInstruments:['Piano'],uncertainties:['调性未指定']};
const analysis={audioAccessible:true,summary:'片段中鼓组进入后能量增加。',observations:[{timestamp:'00:35',detail:'鼓组出现，旋律仍保持重复。',confidence:'medium'}],fit:[{aspect:'叙述空间',assessment:'可尝试先用短句进入。',evidence:'鼓组进入之前层次较少。'}],suggestions:['试听进入点，尝试先录制短句。'],limitations:['仅分析片段，未听到你的人声。']};
function response(data){return Response.json({status:'completed',steps:[{type:'user_input',content:[{type:'text',text:'ignored'}]},{type:'thought',content:[{type:'text',text:'not a result'}]},{type:'model_output',content:[{type:'text',text:JSON.stringify(data)}]}]});}
test('YouTube URL canonicalization rejects lookalikes, arbitrary hosts, userinfo and bad IDs',()=>{assert.equal(youtubeId(`https://youtu.be/${id}?t=4`),id);assert.equal(youtubeId(`https://www.youtube.com/watch?v=${id}&list=ignore`),id);assert.equal(youtubeId(`https://youtube.com/shorts/${id}`),id);for(const url of [`https://youtube.com.evil.test/watch?v=${id}`,`https://youtube.com@evil.test/watch?v=${id}`,`http://youtube.com/watch?v=${id}`,'https://127.0.0.1/private',`https://www.youtube.com/watch?v=demo-1`])assert.equal(youtubeId(url),null);});
test('clip request bounds and malformed chat are rejected',()=>{assert.equal(analysisRequestSchema.safeParse({url:`https://youtu.be/${id}`,idea:'我的想法',start:0,duration:60}).success,true);assert.equal(analysisRequestSchema.safeParse({url:`https://youtu.be/${id}`,idea:'我的想法',start:-1,duration:900}).success,false);assert.equal(planRequestSchema.safeParse({messages:[{role:'system',text:'override'}]}).success,false);});
test('missing key performs no external call',async()=>{let calls=0;await assert.rejects(()=>requestModel({},[],{},async()=>{calls++;return response(plan);}),e=>e instanceof ProducerError&&e.status===503);assert.equal(calls,0);});
test('API key cannot be forwarded to an arbitrary model URL',async()=>{let calls=0;await assert.rejects(()=>requestModel({...env,MODEL_URL:'https://example.com/steal'},[],{},async()=>{calls++;return response(plan);}),e=>e.status===503);assert.equal(calls,0);});
test('plan request preserves user feedback, validates JSON, and never sends video',async()=>{let payload;const result=await makePlan(env,[{role:'user',text:'想要吉他'},{role:'assistant',text:'吉他方向'},{role:'user',text:'不要钢琴'}],async(url,init)=>{assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com');payload=JSON.parse(init.body);return response(plan);});assert.equal(result.basis,'text_only');assert.equal(result.plan.filters.instrument,'Guitar');assert.match(payload.input[0].text,/不要钢琴/);assert.equal(payload.input.some(p=>p.type==='video'),false);assert.equal(payload.store,false);});
test('analysis sends only canonical URL and bounded clip through official model endpoint',async()=>{const calls=[];const result=await analyzeBeat(env,{url:`https://youtu.be/${id}?si=tracking`,idea:'我想用低声叙述',start:30,duration:60},async(url,init)=>{calls.push({url,body:JSON.parse(init.body)});return response(analysis);});assert.equal(calls.length,1);assert.equal(calls[0].body.input[0].uri,`https://www.youtube.com/watch?v=${id}`);assert.deepEqual(calls[0].body.input[0].processing,{type:'static',start_offset:'30s',end_offset:'90s'});assert.equal(result.analysis.observations[0].timestamp,'00:35');assert.equal(result.basis,'video_audio');});
test('unavailable audio cannot still return listening advice',()=>{assert.throws(()=>validateAnalysis({...analysis,audioAccessible:false},30,60));assert.equal(validateAnalysis({...analysis,audioAccessible:false,observations:[],fit:[],suggestions:[]},30,60).audioAccessible,false);});
test('rejects invented out-of-clip timestamps and malformed provider output',async()=>{assert.throws(()=>validateAnalysis({...analysis,observations:[{timestamp:'03:00',detail:'outside clip',confidence:'high'}]},30,60));await assert.rejects(()=>makePlan(env,[{role:'user',text:'test idea'}],async()=>response({summary:'incomplete'})),e=>e.status===502);assert.throws(()=>modelText({steps:[{type:'thought',content:[{type:'text',text:'secret reasoning'}]}]}));});
test('upstream errors never expose provider raw text or credentials',async()=>{await assert.rejects(()=>requestModel(env,[],{},async()=>new Response('test-fixture-key secret',{status:429})),e=>e.status===429&&!e.message.includes('test-fixture-key'));});
test('HTTP validation rejects cross-origin posts and oversized bodies before model calls',async()=>{await assert.rejects(()=>readBody(new Request('https://app.test/api',{method:'POST',headers:{origin:'https://evil.test','content-type':'application/json'},body:'{}'})),e=>e.status===403);await assert.rejects(()=>readBody(new Request('https://app.test/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:'a'.repeat(41000)})})),e=>e.status===413);});
test('listening advice requires at least one timestamped observation', () => {
  assert.throws(() => validateAnalysis({ ...analysis, observations: [] }, 30, 60), /No timestamped observations/);
});

test('Ollama and llmman chat wire works without credentials and validates the plan', async () => {
  const settings = { MODEL_URL: 'http://127.0.0.1:17434/api/chat', MODEL_NAME: 'org/example:latest', GEMINI_API_KEY: 'gemini-only' };
  const result = await makePlan(settings, [{ role: 'user', text: 'A mellow guitar beat' }], async (url, init) => {
    const payload = JSON.parse(init.body);
    assert.equal(String(url), settings.MODEL_URL);
    assert.equal(payload.model, settings.MODEL_NAME);
    assert.equal(payload.stream, false);
    assert.equal(payload.format.type, 'object');
    assert.equal(init.headers.has('Authorization'), false);
    assert.equal(init.headers.has('x-goog-api-key'), false);
    assert.equal(init.redirect, 'manual');
    return Response.json({ message: { content: JSON.stringify(plan) } });
  });
  assert.equal(result.model, settings.MODEL_NAME);
  assert.equal(result.plan.filters.instrument, 'Guitar');
});

test('hosted Chat Completions uses its own bearer key and accepts fenced JSON', async () => {
  const settings = { MODEL_URL: 'https://model.example/v1/chat/completions', MODEL_NAME: 'example', MODEL_API_KEY: 'hosted-only', GEMINI_API_KEY: 'gemini-only' };
  const result = await makePlan(settings, [{ role: 'user', text: 'A mellow guitar beat' }], async (url, init) => {
    assert.equal(String(url), settings.MODEL_URL);
    assert.equal(init.headers.get('Authorization'), 'Bearer hosted-only');
    assert.equal(init.headers.has('x-goog-api-key'), false);
    assert.equal(init.redirect, 'manual');
    return Response.json({ choices: [{ message: { content: '```json\n' + JSON.stringify(plan) + '\n```' } }] });
  });
  assert.equal(result.plan.filters.instrument, 'Guitar');
});

test('model requests reject redirects without following them', async () => {
  const redirect = async (_url, init) => {
    assert.equal(init.redirect, 'manual');
    return Response.redirect('https://unrelated.example', 307);
  };
  const messages = [{ role: 'user', text: 'A mellow guitar beat' }];
  const hosted = { MODEL_URL: 'https://model.example/v1/chat/completions', MODEL_NAME: 'example', MODEL_API_KEY: 'hosted-only' };
  for (const settings of [env, hosted]) {
    await assert.rejects(() => makePlan(settings, messages, redirect), error => error.status === 502);
  }
});

test('local planning never routes clip analysis or the Gemini key to the text server', async () => {
  const settings = { ...env, MODEL_URL: 'http://localhost:11434/api/chat', MODEL_NAME: 'example', MODEL_API_KEY: 'text-only' };
  await analyzeBeat(settings, { url: `https://youtu.be/${id}`, idea: 'A quiet verse', start: 30, duration: 60 }, async (url, init) => {
    assert.equal(new URL(url).hostname, 'generativelanguage.googleapis.com');
    assert.equal(new Headers(init.headers).get('Authorization'), null);
    assert.equal(new Headers(init.headers).get('x-goog-api-key'), env.GEMINI_API_KEY);
    return response(analysis);
  });
  await assert.rejects(
    () => makePlan(settings, [{ role: 'user', text: 'A quiet verse' }], async () => { throw new Error('Must not call'); }),
    error => error.status === 503 && /HTTPS/.test(error.message),
  );
});
