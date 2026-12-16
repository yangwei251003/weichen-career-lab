import test from 'node:test';import assert from 'node:assert/strict';import {esc,number,csv,safeUrl,assertData,createStore,readVault,readRecovery,storageKey} from '../src/core.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};};
test('escaping, formula-safe CSV and safe links',()=>{assert.equal(esc('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;');assert.equal(safeUrl('javascript:alert(1)'),'');assert.ok(safeUrl('https://example.com'));assert.match(csv([['=SUM(A1)', 'a"b']]),/'=SUM/);assert.match(csv([['a"b']]),/a""b/);});
test('numeric validation rejects blanks, nonfinite, objects, booleans, bounds',()=>{for(const x of ['',null,true,[],[1],{},'a',Infinity])assert.throws(()=>number(x));assert.throws(()=>number(-1,{min:0}));assert.equal(number('0',{min:0}),0);});
test('data rejects arrays, malicious fields and excessive depth',()=>{assert.throws(()=>assertData([]));assert.throws(()=>assertData(JSON.parse('{"__proto__":{}}')));assert.throws(()=>assertData({n:Infinity}));let x={};for(let i=0;i<23;i++)x={x};assert.throws(()=>assertData(x));});
test('project store roundtrip and isolation',()=>{const s=storage(),a=createStore('01',()=>{},s),b=createStore('02',()=>{},s);a.save({records:[{name:'杨炜晨'}]});b.save({v:2});assert.equal(createStore('01',()=>{},s).get().records[0].name,'杨炜晨');const copy=a.get();copy.records=[];assert.equal(a.get().records.length,1);assert.equal(readVault(s).projects['02'].data.v,2);});
test('stale writers rejected without deleting valid records',()=>{const s=storage(),a=createStore('01',()=>{},s),b=createStore('01',()=>{},s);a.save({v:1});assert.throws(()=>b.save({v:2}),/另一窗口/);assert.equal(a.get().v,1);});
test('import validates application, ID, schema and keeps previous version',()=>{const s=storage(),a=createStore('01',d=>{if(d.bad)throw Error('invalid');},s);a.save({v:'before'});const backup=a.backup();assert.throws(()=>a.restore({...backup,projectId:'02'}));assert.throws(()=>a.restore({...backup,data:{bad:true}}));a.restore({...backup,data:{v:'after'}});assert.equal(a.get().v,'after');assert.equal(readRecovery(s).data.v,'before');});
test('corrupt storage refuses to overwrite and failed writes preserve cached value',()=>{const s=storage();s.setItem(storageKey,'broken');assert.throws(()=>createStore('01',()=>{},s));const s2=storage(),a=createStore('01',()=>{},s2);s2.setItem=()=>{throw Error('quota');};assert.throws(()=>a.save({v:1}));assert.deepEqual(a.get(),{});});

test('all project stores preserve the previous record until an explicit clear',()=>{
  for(let n=1;n<=40;n++){
    const id=String(n).padStart(2,'0'),memory=storage(),store=createStore(id,undefined,memory);
    const empty=store.backup(),record={records:[{id,value:'test'}]};
    store.save(record);
    assert.throws(()=>store.restore(empty),/空备份/);
    assert.deepEqual(store.get(),record);
    assert.throws(()=>store.restore({...empty,schemaVersion:0}));
    assert.throws(()=>store.restore({...empty,projectId:'00'}));
    store.restore(empty,{confirmClear:true});
    assert.deepEqual(store.get(),{});
    store.restore(readRecovery(memory));
    assert.deepEqual(store.get(),record);
  }
});
