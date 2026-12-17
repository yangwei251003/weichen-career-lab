import test from 'node:test';
import assert from 'node:assert/strict';
import {measure,compareParameters,productSeed,interviewReply,interviewQuestions,roles,sensitivity,costSeed} from '../src/groups/g2/logic.js';
test('只比较同量纲的复核单值',()=>{
 const a=productSeed.params[0],b={...a,unit:'kg',value:'1.219'};
 assert.equal(measure(a).value,measure(b).value);
 assert.equal(compareParameters(a,b).comparable,true);
 for(const v of [{condition:'待核'},{unit:'mm'},{value:'1 ± 0.1'},{reviewed:false}])assert.equal(compareParameters(a,{...b,...v}).comparable,false);
});
test('同题重问得到本角色具体的条件',()=>{
 for(const id of Object.keys(roles))for(const [topic,q] of Object.entries(interviewQuestions)){
 const first=interviewReply(id,topic,[],'是不是？');
 assert.equal(interviewReply(id,topic,[{topic,...first}],q).answer,roles[id].answers[topic]);
 }
});
test('单项敏感度不改变原输入',()=>{
 const i=structuredClone(costSeed.input),r=sensitivity(i,10);
 assert.equal(r[0].key,'quote');assert.ok(Math.abs(r[1].delta+3600)<1e-6);
 assert.equal(r.at(-1).delta,0);assert.deepEqual(i,costSeed.input);
});
