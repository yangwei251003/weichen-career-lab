import {test} from 'node:test';
import assert from 'node:assert/strict';
import {attemptsFor,isDue} from '../src/groups/g1/review.js';
import {cueLines,cuePrint,dueToday} from '../src/groups/g2/desk.js';
import {handoffQueues} from '../src/groups/g3/handoff.js';
import {feedbackPairs} from '../src/groups/g4/nengce.js';
import {nextResearch} from '../src/groups/g5/regions.js';
import {commitmentReport} from '../src/groups/g6/relationships.js';
import {pauseScenario} from '../src/groups/g6/runway.js';
import {rankedTests} from '../src/groups/g7/opportunities.js';
import {withoutStop} from '../src/groups/g8/route.js';
import {spendingRisks} from '../src/groups/g8/hardware.js';
import {hardwareSeed,routeSeed} from '../src/groups/g8/seeds.js';

test('04 attempts stay attached to a single prompt and sort by practice date',()=>{
  const attempts=[{cardId:'a',date:'2026-02-02'},{cardId:'b',date:'2026-02-03'},{cardId:'a',date:'2026-01-31'}];
  assert.equal(attemptsFor({attempts},'a')[0],attempts[2]);
  assert.equal(attemptsFor({attempts},'a').length,2);
});
test('05 latest review supersedes original date, withdrawn choices stay closed',()=>{
  const r={updates:[],reviewDate:'2026-02-01'};
  assert.ok(isDue(r,r.reviewDate));
  r.updates.push({nextReview:'2026-02-05'});
  assert.ok(!isDue(r,r.reviewDate));
  assert.ok(!isDue({...r,status:'已撤回'},'2026-03-01'));
});
test('09 group by line, retain untrusted text as text and disclose overflow',()=>{
  const result={unresolved:[0,2,3,1,2,4,5,6,7,8].map(line=>({line,kind:'数字无来源',text:'<b>危险</b>',detail:'未核实'}))};
  assert.deepEqual(cueLines(result).map(r=>r.line),[1,2,3,4,5,6,7,8,0]);
  const html=cuePrint({title:'演示',minutes:5},result);
  assert.equal(html.match(/<article>/g).length,7);
  assert.ok(!html.includes('<b>危险') && html.includes('另有 2 处'));
  assert.equal(cueLines({unresolved:[]}).length,0);
});
test('10 explicit permission, open stage, same day and real authorization are all required',()=>{
  const row={kind:'真实授权',authorization:'测试',contact:'允许联系',due:'2026-04-02',stage:'线索',next:'核对'};
  const variants=[{kind:'演示'},{authorization:''},{contact:'已撤回'},{contact:undefined},{stage:'已结束'},{stage:'已成交'},{due:'2026-04-01'},{due:'2026-04-03'}];
  assert.deepEqual(dueToday([row,...variants.map(v=>({...row,...v}))],row.due),[row]);
});
test('15 acceptance remains pending even after the author submits',()=>{
  const [work,ready]=handoffQueues([{id:'a',title:'材料',deps:[],status:'ready'},{id:'b',title:'测试',deps:['a'],status:'todo'}]);
  assert.deepEqual(work[0].waiting,['材料']);assert.deepEqual(ready[0].downstream,['测试']);
});
test('19 unmatched negative observations remain visible before linked ones',()=>{
  const state={sessions:[{id:'a',negative:'缺少单位'},{id:'b',negative:'信息不全'}],improvements:[{evidenceIds:['a']}]};
  const list=feedbackPairs(state);assert.equal(list[0].session.id,'b');assert.equal(list[1].tests.length,1);
});
test('24 high-impact free checks come before expensive ones and unknown durations',()=>{
  const queue=nextResearch([{hours:'0'},{effect:'改变结论',hours:''},{effect:'改变结论',hours:'4'},{effect:'改变结论',hours:'0'}]);
  assert.deepEqual(queue.map(x=>x.hours),['0','4','','0']);
});
test('26 private export includes only open commitments for the selected person',()=>{
  const d={promises:[{person:'p',status:'待完成',task:'交样',due:'2026-02-01'},{person:'p',status:'完成',task:'已交付'},{person:'q',status:'待完成',task:'其他对象'}]};
  assert.equal(commitmentReport(d,'p'),'# 本人待完成承诺\n\n- 2026-02-01 · 交样');
});
test('28 even forged selection cannot remove living expenses, balance is not mutated',()=>{
  const d={version:1,input:{cash:5000,protectedCash:0,living:100,family:0,debt:0,income:0,recoverMonth:3,projectInitial:200,projectMonthly:100,bufferMonths:1,horizon:2,source:'样例'},oneoffs:[{id:'a',month:1,name:'必需',kind:'生活',amount:100},{id:'b',month:1,name:'实验',kind:'项目',amount:120}]};
  const before=structuredClone(d);
  assert.equal(pauseScenario(d,'全程无收入',new Set(['initial','monthly','extra-0','extra-1'])).end,4700);
  assert.deepEqual(d,before);
});
test('32 finished tests go last, prioritise falsification with a low cost',()=>{
  const tests=rankedTests({probes:[{impact:'需调整',cost:'0'},{impact:'推翻方向',cost:'1',observed:'反馈'},{impact:'推翻方向',cost:'20'},{impact:'推翻方向',cost:'3'}]});
  assert.deepEqual(tests.map(t=>t.cost),['3','20','0','1']);
});
test('38 remove first and last without changing the original or adding paused stops',()=>{
  const s=structuredClone(routeSeed);s.points[1].status='暂停';const before=structuredClone(s);
  const a=withoutStop(s,s.points[0].id);assert.ok(a[0].removed);assert.equal(a[1].next,a[0].old);
  const z=withoutStop(s,s.points.at(-1).id);assert.ok(z.at(-1).removed);assert.equal(z[0].next,z[0].old);assert.deepEqual(s,before);
});
test('40 material exposure is aggregated, a paper rehearsal does not validate a need',()=>{
  const d=structuredClone(hardwareSeed);d.bom[1].qty=100;d.needs[1].status='反复出现';
  d.trials=[{type:'纸面模拟',result:'完成',needId:'n2'}];
  assert.equal(spendingRisks(d)[0].id,'n2');
  d.trials[0].type='低风险模型';assert.equal(spendingRisks(d)[0].id,'n1');
});
