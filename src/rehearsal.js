import {esc,download} from './core.js'
import {seed11} from './groups/g3/activity.js'
import {seed12} from './groups/g3/equipment.js'
import {seed13} from './groups/g3/facts.js'
import {seed14} from './groups/g3/materials.js'
import {seed16} from './groups/g4/inspection.js'
import {seed17} from './groups/g4/learning.js'
import {seed18} from './groups/g4/planner.js'
import {planMission} from './groups/g4/planner-logic.js'
import {seed20} from './groups/g4/evaluation.js'
import {referenceLabel} from './groups/g4/evaluation-logic.js'
import {englishSeed,bilingualSeed,trainingSeed,quoteSeed} from './groups/g5/seeds.js'
import {quoteScenario,trainingProgress} from './groups/g5/logic.js'
import {trialSeed,experimentSeed,businessSeed} from './groups/g6/logic.js'
import {seed31,seed33,seed34,seed35} from './groups/g7/seeds.js'
import {ACTIONS,playGame} from './groups/g7/logic.js'
import {runningSeed,contentSeed,gameSeed} from './groups/g8/seeds.js'

import {assetStates} from './groups/g3/logic.js'
import {inspectionStates} from './groups/g4/inspection-logic.js'

// Standard Code 39. Preserve exact case by declining unsupported identifiers.
function inventoryMark(code){
 if(!/^[A-Z0-9 .$/+%-]{1,24}$/.test(code))return '<p>此编号请手工输入，条码仅支持 24 位以内的 Code 39 字符。</p>'
 const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*'
 const patterns=[0x034,0x121,0x061,0x160,0x031,0x130,0x070,0x025,0x124,0x064,
  0x109,0x049,0x148,0x019,0x118,0x058,0x00d,0x10c,0x04c,0x01c,0x103,0x043,
  0x142,0x013,0x112,0x052,0x007,0x106,0x046,0x016,0x181,0x0c1,0x1c0,0x091,
  0x190,0x0d0,0x085,0x184,0x0c4,0x0a8,0x0a2,0x08a,0x02a,0x094]
 let x=12,bars=''
 for(const char of '*'+code+'*'){
  const bits=patterns[chars.indexOf(char)]
  for(let i=0;i<9;i++){
   const width=bits&(256>>i)?3:1
   if(i%2===0)bars+=`<rect x="${x}" y="2" width="${width}" height="47"/>`
   x+=width
  }
  x++
 }
 return `<svg role="img" aria-label="器材编号条码" style="display:block;width:100%;max-width:560px;background:white" viewBox="0 0 ${x+12} 52">${bars}</svg>`
}
const seeds={11:seed11,12:seed12,13:seed13,14:seed14,16:seed16,17:seed17,18:seed18,20:seed20,
 21:englishSeed,22:bilingualSeed,23:trainingSeed,25:quoteSeed,27:trialSeed,29:experimentSeed,30:businessSeed,
 31:seed31,33:seed33,34:seed34,35:seed35,36:gameSeed,37:runningSeed,39:contentSeed}
const titles={11:'讲师缺席推演',12:'器材借还卡',13:'事实引用反查',14:'裁切安全区',16:'同点复发',17:'缺证判断',18:'双方案约束',20:'误差样本矩阵',
 21:'定点复练',22:'双语规格核对',23:'岗位补考包',25:'回款延期时间轴',27:'双方验收意见',29:'从原话到退款',30:'差额拆解',31:'跨月原文',
 33:'概率校准',34:'单轮分叉',35:'撤去依据',36:'错因迁移',37:'训练异常复查',39:'字幕与来源'}
const button=(name,label)=>`<button type="button" data-do="${name}">${esc(label)}</button>`
const input=(name,label,value='',type='text',limits='')=>`<label>${label}<input data-key="${name}" type="${type}" value="${esc(String(value))}" ${limits}></label>`
const area=(name,label,value)=>`<label>${label}<textarea data-key="${name}" rows="3">${esc(value)}</textarea></label>`
const select=(name,label,values)=>`<label>${label}<select data-key="${name}">${values.map((v,i)=>`<option value="${i}">${esc(String(v))}</option>`).join('')}</select></label>`
const lines=rows=>rows.length?'<ol>'+rows.map(v=>'<li>'+esc(String(v))+'</li>').join('')+'</ol>':'<p>当前条件下没有记录。</p>'
const parts=t=>String(t||'').split(/[,，、\n]/).map(x=>x.trim()).filter(Boolean)
const uniq=a=>[...new Set(a)]
const money=x=>Number(x).toFixed(2)
const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const save=(name,data)=>download(name+'.json',JSON.stringify(data,null,2),'application/json')
export function attachLab(root,id,store){
 if(!titles[id])return
 const wrap=document.createElement('details')
 wrap.className='case-lab'
 wrap.innerHTML=`<summary>进阶练习　/　${titles[id]}</summary><div class="lab-pane"></div>`
 root.before(wrap)
 const pane=wrap.querySelector('.lab-pane')
 const previous=store.save.bind(store)
 store.save=value=>{
  const result=previous(value)
  if(wrap.open){
   const note=pane.querySelector('p')
   if(note)note.textContent='原记录已更新。本次仍按展开时的数据试算，导出所需结果后重新展开以同步。'
  }
  return result
 }
 function open(){
  if(!wrap.open)return
  const raw=store.get(), own=Object.keys(raw).length>0, sample=seeds[id]
  const data=own?raw:structuredClone(typeof sample==='function'?sample():sample)
  pane.innerHTML=`<p>${own?'当前项目已保存资料':'内置示例'} · 此处试算不改原记录。收起前请导出所需结果。</p>
    <div class="lab-fields"></div><div class="lab-result" role="status"></div>`
  const fields=pane.querySelector('.lab-fields'),out=pane.querySelector('.lab-result')
  const el=k=>fields.querySelector('[data-key="'+k+'"]')
  const get=k=>el(k).value.trim()
  const number=k=>{if(!get(k)||!el(k).checkValidity()||!Number.isFinite(+get(k)))throw Error('请核对数字及范围。');return +get(k)}
  const show=html=>{out.innerHTML=html}
  let update=()=>{}
  function run(action=''){
   try{update(action)}catch(error){show('<p>'+esc(error.message)+'</p>')}
  }
  pane.oninput=e=>{if(e.target.matches('input,textarea,select'))run(e.target.dataset.key)}
  pane.onclick=e=>{const b=e.target.closest('[data-do]');if(b)run(b.dataset.do)}
  const form=(content,fn)=>{fields.innerHTML=content;update=fn;run()}
  const need=a=>{if(!a?.length)throw Error('请先在主应用添加并保存记录，再展开本练习。');return a}
  try{
   switch(Number(id)){
   case 11:{
    const events=need(data.events),names=uniq(events.map(e=>e.owner))
    form(select('absent','缺席负责人',names)+input('team','候选人，逗号分隔',own?names.join(','):'候补甲,候补乙'),()=>{
     const absent=names[number('absent')]
     show(lines(events.filter(v=>v.owner===absent||v.tasks.some(t=>t.owner===absent)).map(e=>{
      const free=uniq(parts(get('team'))).filter(n=>n!==absent&&!events.some(v=>v.start<e.end&&v.end>e.start&&(v.owner===n||v.tasks.some(t=>t.owner===n))))
      return e.title+' · '+e.start+' · 可询问 '+(free.join('、')||'暂无')+' · 待确认出席、资质与 '+(e.tasks.filter(t=>!t.done).map(t=>t.title).join('、')||'场地交接')
     }))+'每场单独排查已登记时间冲突，未锁定候补档期。')
    });break
   }
   case 12:{
    const assets=need(data.assets)
    form(select('asset','按编号选择',assets.map(a=>a.code+' · '+a.model))+input('code','输入或用扫码枪读入编号',assets[0].code)+button('print','打印当前借还卡'),key=>{
     if(key==='asset')el('code').value=assets[number('asset')].code
     const a=assets.find(a=>a.code===get('code'))
     if(!a)return show('未找到该编号，请复核标签。')
     show(`<article class="loan"><b>${esc(a.code)}　${esc(a.model)}</b><p>当前状态 · ${esc(assetStates[a.status]||a.status)}　归还期限 · ${esc(a.due||'未登记')}</p>
      ${inventoryMark(a.code)}<p>借出 ______　归还 ______　经手人 ______</p><small>仅供核对，操作后在台账登记。此卡不含个人联系方式。</small></article>`)
     if(key==='print')window.print()
    });break
   }
   case 13:{
    const facts=need(data.facts),f=facts[0]
    form(select('fact','选择事实',facts.map(x=>x.subject+' / '+x.field+' '+x.value+x.unit))+area('docs','待查材料 · 每行注明标题和原文',own?'':'招生海报 · 总计 '+f.value+f.unit+'\n开场讲稿 · '+f.value+' '+f.unit)+input('replace','拟变更值'),()=>{
     const x=facts[number('fact')],target=(String(x.value)+(x.unit||'')).replace(/\s/g,'')
     const rows=get('docs').split('\n').filter(v=>v.replace(/\s/g,'').split(target).some((s,i,a)=>i<a.length-1&&!/\d$/.test(s)&&!(!x.unit&&/^\d/.test(a[i+1]))))
     show('<b>待复核 '+rows.length+' 处 · '+esc(target+' → '+(get('replace')||'待定')+(x.unit||''))+'</b>'+lines(rows)+'仅核对粘贴材料中的同值同单位，须检查主体与范围。')
    });break
   }
   case 14:{
    const files=need(data.files)
    form(select('file','交付文件',files.map(f=>f.name))+input('margin','成品安全边距 mm',8,'number','min="0" step="any"'),()=>{
     const f=files[number('file')],r=f.spec||data.requirements,w=r.widthMm*r.scale,h=r.heightMm*r.scale,m=number('margin')
     if(!(w>2*m&&h>2*m))return show('安全边距超过半幅，请减小。')
     const ppi=Math.min(f.width/w,f.height/h)*25.4
     show(`<svg viewBox="0 0 ${w} ${h}" style="max-height:230px;width:100%" aria-label="外框裁切，内框安全区" role="img"><rect width="100%" height="100%" fill="#edc6ad"/><rect x="${m}" y="${m}" width="${w-2*m}" height="${h-2*m}" fill="#c8e6dc" stroke="#174941" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
      <p>成品 ${w} × ${h} mm · 绿色安全区 ${w-2*m} × ${h-2*m} mm。仅示意尺寸，文字位置需人工比对。</p>`+
      (!ppi?'没有像素尺寸，需原文件核对。':money(ppi)+' PPI · '+(ppi>=r.minPpi?'达到设定像素门槛':'换至少 '+Math.ceil(w*r.minPpi/25.4)+' × '+Math.ceil(h*r.minPpi/25.4)+' px 原图或等比缩至 '+Math.floor(100*ppi/r.minPpi)+'%')))
    });break
   }
   case 16:{
    const all=need(data.cases),spots=uniq(all.map(c=>c.location))
    form(select('spot','巡检点位',spots)+input('new','复查时发现的问题')+select('old','关联旧单',['仅查看'])+button('link','下载关联复查单'),key=>{
     const cases=all.filter(c=>c.location===spots[number('spot')])
     if(!key||key==='spot'){
       el('old').replaceChildren(new Option('仅查看','0'))
       cases.forEach((x,i)=>el('old').add(new Option(x.id+' · '+x.title,String(i+1))))
     }
     const old=cases[number('old')-1],desc=get('new')
     const known=cases.filter(c=>c.status==='closed')
     const back=cases.flatMap(c=>c.history.filter(h=>h.action==='recheckFail')).length
     const link=old&&desc
     show('<b>历史记录 '+cases.length+' 单 · 已关闭 '+known.length+' · 复查未通过 '+back+' 次</b>'+
       lines(cases.map(c=>c.id+' · '+c.title+' / '+inspectionStates[c.status]))+
       (desc?esc('本次 · '+desc+' ↔ 关联旧单 '+(old?old.id:'尚未选择')):'请对比新旧问题后选择原单。')+
       (link?(old.status==='closed'?' · 新增 1 次待核实复发':' · 旧单未关闭，不计复发'):''))
     if(key==='link'&&link)save('followup',{location:old.location,prior:old.id,previous:old.title,now:desc,possibleRecurrence:old.status==='closed',verified:false})
     else if(key==='link')show('请选择旧单并填写复查问题。')
    });break
   }
   case 17:{
    const cases=need(data.cases)
    form(select('case','复盘案例',cases.map(x=>x.title))+select('verdict','仅据现象能确认原因吗？',['可以','信息不足'])+input('missing','指出一条缺失信息')+button('check','核对判断'),key=>{
     const x=cases[number('case')],other=cases[(number('case')+1)%cases.length]
     show('<b>只展示现象</b>'+lines([x.symptom,'对照情形 · '+(other===x?'同一现象，但现场条件和设备版本未知。':other.symptom)])+
       (key==='check'?(number('verdict')&&/版本|日志|环境|机型|条件|报错|信息|记录|固件|数据|现场|状态|证据|时间|来源|型号|配置|参数/.test(get('missing'))?'已保留判断，请对照所缺证据（关键词练习，需自行复核） · ':'不要凭现象定因，请写出具体缺项。')+esc(x.unknown||x.questions||'检查版本、日志和环境'):''))
    });break
   }
   case 18:{
    const a=data.params
    form(input('wind','方案 B 假设风速',+a.maxWind+1,'number','min="0" step="any"')+input('mass','方案 B 假设载荷',a.payload,'number','min="0" step="any"')+button('keep','导出两案'),key=>{
     const plans=[a,{...a,wind:number('wind'),payload:number('mass')}]
     const results=plans.map(p=>planMission(data.map,p,data.order))
     show('教学仿真 · 禁用于实际飞行'+lines(results.map((r,i)=>'AB'[i]+' · '+(r.reasons[0]||'当前约束通过')+' · '+money(r.distance)+' m')))
     if(key==='keep')save('teaching-comparison',{simulation:true,plans,results})
    });break
   }
   case 20:{
    const models=uniq(need(data.predictions).map(p=>p.model))
    const groups=['全部',...uniq(data.samples.map(s=>s.group))]
    let selected=null
    form(select('model','模型',models)+select('group','采集组',groups),key=>{
     const rows=data.samples.filter(s=>s.split==='test'&&(!number('group')||s.group===groups[number('group')])).map(s=>{
      const p=data.predictions.findLast(p=>p.sampleId===s.id&&p.model===models[number('model')])
      return [s,referenceLabel(s).label,p?.label||'缺预测']
     })
     const labels=uniq(rows.flatMap(r=>r.slice(1)))
     if(key.startsWith('cell'))selected=key
     else selected=null
     let details=''
     const matrix=labels.map((a,i)=>'<p>参考 '+esc(a)+' → '+labels.map((b,j)=>{
      const list=rows.filter(r=>r[1]===a&&r[2]===b),token='cell'+i+'_'+j
      if(token===selected)details=lines(list.map(([s])=>s.name+' / '+s.group+' · '+s.content))
      return button(token,b+' '+list.length)
     }).join('')+'</p>').join('')
     show((matrix||'此组没有测试样本。')+details)
    });break
   }
   case 21:{
    let notes=[]
    form(input('second','漏说位置（秒）',12,'number','min="0" max="86400"')+select('kind','遗漏类型',['单位','限制条件'])+input('cue','复练台词',own?'':'55 minutes under test conditions')+button('mark','标记片段')+button('export','导出复练段'),key=>{
     if(key==='mark'&&!get('cue'))return show('请填写需要复练的台词。')
     if(key==='mark'&&get('cue'))notes.push({time:number('second'),reason:['单位','限制条件'][number('kind')],text:get('cue')})
     notes.sort((a,b)=>a.time-b.time)
     if(key==='export'&&notes.length)save('retry',notes)
     const x=key.startsWith('play')?notes[+key.slice(4)]:null
     show(x?'<b>'+time(x.time)+' · '+esc(x.reason)+'</b><p lang="en">'+esc(x.text)+'</p>'+button('all','返回标记'):'只练标记台词，无需录音。'+notes.map((n,i)=>button('play'+i,time(n.time)+' '+n.reason)).join(''))
    });break
   }
   case 22:{
    const docs=need(data.docs)
    const tokens=text=>text.match(/[A-Za-z]+[\d-]+\w*|\d+(?:\.\d+)?|分钟|千克|小时|公斤|米|英尺|毫秒|\b(?:RTK|Matrice|minutes?|mins?|hours?|kg|m|ms|ft)\b/gi)||[]
    const norm=x=>x.toLowerCase().replace(/^(分钟|minutes?|mins?)$/,'min').replace(/^(公斤|千克)$/,'kg').replace(/^米$/,'m').replace(/^(小时|hours?)$/,'h').replace(/^毫秒$/,'ms').replace(/^英尺$/,'ft')
    form(select('doc','核对文档',docs.map(x=>x.title))+area('zh','中文',docs[0].zh)+area('en','英文',docs[0].en),key=>{
     if(key==='doc')for(const k of ['zh','en'])el(k).value=docs[number('doc')][k]
     const a=tokens(get('zh')),b=tokens(get('en'))
     show('按出现顺序核对已知单位、数字与型号片段'+Array.from({length:Math.max(a.length,b.length)},(_,i)=>{
      const diff=norm(a[i]||'')!==norm(b[i]||'')
      const text=esc((a[i]||'缺失')+' ↔ '+(b[i]||'缺失'))
      return '<p>'+(diff?'<mark>差异 · '+text+'</mark>':text)+'</p>'
     }).join('')+(!a.length&&!b.length?'没有可核对的字段。':''))
    });break
   }
   case 23:{
    const c=data.course,people=need(data.learners)
    form(select('learner','在本机核对',people.map(x=>x.name))+input('role','岗位',c.audience||'培训支持')+
     c.tasks.map((t,i)=>`<label><input type="checkbox" data-key="task${i}" checked>岗位需要 · ${esc(t.title)}</label>`).join('')+button('save','下载匿名补考包'),key=>{
      const tasks=trainingProgress(c,people[number('learner')],data.assessments).rows.filter((r,i)=>el('task'+i).checked&&!r.passed).map(({task})=>({title:task.title,criteria:task.criteria}))
      show('未达标或未评估 '+tasks.length+' 项'+lines(tasks.map(t=>t.title)))
      if(key==='save'&&!get('role'))return show('请先填写岗位。')
      if(key==='save'&&tasks.length&&get('role'))save('retest',{role:get('role'),version:c.version,source:c.source,tasks})
    });break
   }
   case 25:{
    form(input('delay','尾款延期天数',0,'range','min="0" max="180"'),()=>{
     const delay=number('delay'),r=quoteScenario(data.deal,{fx:1,freight:1,service:1,delay})
     const day=r.timeline.find(v=>v.balance===r.minBalance)?.day??0
     show('<b>延期 '+delay+' 天 · 最大缺口 '+money(r.gap)+(r.gap?' · 第 '+(Math.floor(day/30)+1)+' 月':'')+'</b>（每月按 30 天）'+lines(r.timeline.map(x=>'D+'+x.day+' '+x.labels.join('、')+' · 收 '+x.income+' / 支 '+x.cost+' → 余额 '+money(x.balance))))
    });break
   }
   case 27:{
    const {A,B}=data.reviews
    form(['A','B'].map((side,i)=>'<fieldset><legend>合伙人 '+side+'</legend>'+
     input('d'+i,'验收判断',[A,B][i].decision)+input('r'+i,'判断依据',[A,B][i].contribution||(!own?['样品按时交付','未附测试记录'][i]:''))+'</fieldset>').join(''),()=>{
     const same=get('d0')===get('d1')&&get('d0')!=='待讨论'&&get('d0')
     show((same?'判断相同':'判断待对齐')+' · '+(get('r0')&&get('r0')===get('r1')?'依据一致':'依据不同或缺失')+'。下一次交付前，双方各写一条通过条件，独立核对同一份样品与记录。')
    });break
   }
   case 29:{
    const notes=data.experiments.flatMap(x=>x.observations.map(o=>({...o,experiment:x.name})))
    if(!notes.length&&!own)['问题访谈','付费意向','实际付款','退款'].forEach((type,i)=>notes.push({date:'示例 D'+i,experiment:'试用',customer:'甲',type,quote:['愿意试试','考虑购买','完成首付','未实际使用，提出退款'][i]}))
    const who=uniq(need(notes).map(x=>x.experiment+' / '+x.customer))
    form(select('who','实验与匿名对象',who),()=>{
     const a=notes.filter(o=>o.experiment+' / '+o.customer===who[number('who')]).sort((a,b)=>a.date.localeCompare(b.date))
     const has=t=>a.some(x=>x.type===t)
     show(lines(a.map(x=>x.date+' · '+x.type+' '+(x.quote||x.evidence||'')+' '+(x.amount||'')))+
      (has('实际使用')?'有使用记录':'尚无使用记录')+' · '+(has('实际付款')?'有付款记录':'意向不能当付款')+(has('退款')?' · 追查退款原因与原付款':''))
    });break
   }
   case 30:{
    const orders=need(data.orders)
    form(input('observed','同期实际净收款，供核对',0,'number','step="0.01"'),()=>{
     let net=0
     const rows=orders.map(o=>{
      const amount=t=>o.events.filter(e=>e.date>=data.from&&e.date<=data.to&&e.type===t).reduce((s,e)=>s+Math.round(+e.amount*100),0)
      const cash=amount('收到款项')-amount('退还款项')
      net+=cash
      return o.name+' · 确认收入与净收款差 '+money((amount('收入确认')-amount('收入冲回')-cash)/100)+' · 退款 '+money(amount('退还款项')/100)
     })
     show(`<details><summary>${esc(data.from)} 至 ${esc(data.to)} · 账内净收 ${money(net/100)} · 账外待解释差额 ${money(number('observed')-net/100)} ↓</summary>${lines(rows)}跨期收款需对照期初余额，不能直接认作未收款。</details>`)
    });break
   }
   case 31:{
    const list=need(data.items),topics=uniq(list.map(i=>i.topic)).sort((a,b)=>list.filter(x=>x.topic===b&&x.published).length-list.filter(x=>x.topic===a&&x.published).length)
    form(select('topic','同一要求',topics),()=>{
     const rows=list.filter(i=>i.topic===topics[number('topic')]).sort((a,b)=>a.published.localeCompare(b.published))
     const seen=new Set(),filtered=rows.filter(x=>{
      const k=x.fact.replace(/\s/g,'')||x.url
      if(seen.has(k))return false
      seen.add(k);return true
     })
     show('折叠 '+(rows.length-filtered.length)+' 条相同摘录 · 单次记录不能证明趋势。<div class="lab-fields">'+filtered.map(x=>'<blockquote>'+esc((x.published.slice(0,7)||'无发布日期')+' · '+x.fact)+'<p>'+esc(x.url)+'</p></blockquote>').join('')+'</div>')
    });break
   }
   case 33:{
    const rows=data.predictions.filter(p=>p.kind==='本人判断'&&['yes','no'].includes(p.result?.outcome))
    const buckets=a=>Array.from({length:5},(_,k)=>{
     const list=a.filter(x=>Math.min(4,Math.floor(x.probability/20))===k)
     return (k*20)+'–'+(k*20+20)+'% · n='+list.length+(list.length>=5?' · 实际发生 '+money(list.filter(x=>x.result.outcome==='yes').length*100/list.length)+'%':' · 样本不足')
    })
    form(select('view','查看',['本人已结算','独立教学样本']),()=>{
     const a=number('view')?Array.from({length:40},(_,i)=>({probability:i%5*20+10,result:{outcome:i%8<i%5+2?'yes':'no'}})):rows
     show('可用 '+a.length+' 条。展示门槛为总计 20 条、每箱 5 条，非统计保证。各箱左闭右开，末箱含 100%。'+lines(a.length>=20?buckets(a):a.map(r=>r.question+' · '+r.probability+'% / '+r.result.outcome)))
    });break
   }
   case 34:{
    const last=data.history.at(-1),useLast=!data.actions.length&&last?.actions?.length
    const list=data.actions.length?data.actions:useLast?last.actions:['steady','steady','steady','steady','steady']
    form(select('round','分叉回合',list.map((x,i)=>(i+1)+' · '+ACTIONS[x].label))+select('action','只改变这一轮',Object.values(ACTIONS).map(a=>a.label)),()=>{
     const branch=list.slice();branch[number('round')]=Object.keys(ACTIONS)[number('action')]
     const trace=seq=>{
      let result
      for(let n=1;n<=seq.length;n++){result=playGame(seq.slice(0,n),useLast?last.initial:data.initial);if(result.cash<0)break}
      return result.rounds
     }
     const a=trace(list),b=trace(branch)
     show((data.actions.length?'按当前回合重放':useLast?'最近存档':'基准示例 · 五轮稳交付')+' · 各轮外部事件不变'+lines(a.map((r,i)=>'第 '+(i+1)+' 轮 · 原现金 '+r.cash+' → '+(b[i]?b[i].cash+' · 差 '+money(b[i].cash-r.cash):'已提前结束'))))
    });break
   }
   case 35:{
    const nodes=need(data.nodes)
    form(select('hidden','试着隐藏一项依据',nodes.map(x=>x.claim)),()=>{
     const first=nodes[number('hidden')].id,removed=new Set([first])
     let changed=true
     while(changed){
      changed=false
      for(const node of nodes){
       const refs=data.edges.filter(e=>e.to===node.id&&e.type==='支持')
       if(!removed.has(node.id)&&refs.length&&refs.every(e=>removed.has(e.from))){removed.add(node.id);changed=true}
      }
     }
     const affected=nodes.filter(n=>n.id!==first&&removed.has(n.id))
     show('失去全部显式支持的结论'+lines(affected.map(n=>n.claim))+'只追踪支持边，不据此断言结论为假。')
    })
    if(nodes.length>1){el('hidden').selectedIndex=1;run()}
    break
   }
   case 36:{
    const errors=data.sessions.flatMap(x=>x.errors||[])
    const short=errors.filter(x=>x.includes('短路')).length
    const circuit=!errors.length||short>=errors.length/2
    form(button('yes','会')+button('no','不会'),k=>{
     const question=circuit?'模拟灯泡两端被理想导线直接相连，灯泡还会正常亮吗？':'简化模型已达到高度上限，继续增加同方向指令就一定上升吗？'
     show((errors.length?'已保存探索中有 '+errors.length+' 条错误，优先练习高频原理。':'还没有错题，先试一个迁移例子。')+'<p>'+question+'</p>'+(k?(k==='no'?'正确。':'再想想。')+(circuit?'理想短接使两端电位相同。仅限仿真。':'模型已触及上限。'):''))
    });break
   }
   case 37:{
    const a=need(data.runs).slice().sort((x,y)=>x.date.localeCompare(y.date))
    const seen=new Set()
    const flagged=a.map((x,i)=>{
     const key=[x.date,x.distance,x.seconds].join('|'),repeat=seen.has(key);seen.add(key)
     const gap=i>0&&(Date.parse(x.date)-Date.parse(a[i-1].date))>7*86400000
     return [repeat?'疑似重复':'',gap?'间隔超 7 天，核对缺段':'',!(x.seconds>0&&x.distance>0)?'缺时长或距离':''].filter(Boolean).join('、')
    })
    form(a.map((x,i)=>`<label><input type="checkbox" data-key="run${i}" checked>${esc(x.date+' · '+x.distance+' km '+flagged[i])}</label>`).join(''),()=>{
     const chosen=a.filter((x,i)=>el('run'+i).checked),peak=Math.max(1,...chosen.map(x=>x.distance))
     show('纳入 '+chosen.length+' 次 · '+money(chosen.reduce((x,r)=>x+Number(r.distance),0))+' km · 取消勾选仅影响本次趋势'+chosen.map(x=>`<p>${esc(x.date)}　<meter min="0" max="${peak}" value="${+x.distance}" aria-label="距离"></meter> ${+x.distance} km</p>`).join(''))
    });break
   }
   case 39:{
    const marks=need(data.sections),approved=marks.map(x=>x.text),texts=approved.slice()
    let t=0,index=0
    const labels=marks.map(s=>{const label=time(t)+' · '+s.title;t+=Number(s.seconds);return label})
    form(select('part','按字幕起点回看',labels)+area('text','本轮改稿',texts[0])+button('accept','已复核本段'),key=>{
     index=number('part')
     if(key==='part')el('text').value=texts[index]
     if(key==='text')texts[index]=get('text')
     if(key==='accept'&&texts[index])approved[index]=texts[index]
     const refs=data.claims.filter(c=>parts(marks[index].claimIds).includes(c.id))
     show('引用来源'+(refs.length?refs.map(c=>'<p>'+esc(c.claim+' / '+c.boundary)+' · '+(/^https?:\/\//i.test(c.source)?'<a rel="noopener noreferrer" target="_blank" href="'+esc(c.source)+'">打开原文</a>':esc(c.source))+'</p>').join(''):'暂无关联')+'本轮待重审'+lines(labels.filter((v,i)=>texts[i]!==approved[i])))
    });break
   }
   }
  }catch(error){show(esc(error.message))}
 }
 wrap.ontoggle=open
 // At the next session invite a transfer prediction before repeating the same task.
 if(Number(id)===36&&store.get().sessions?.some(s=>s.errors?.length)) wrap.open=true
}
