import {esc} from '../../core.js'
import {jobEligibility,compareOption} from './logic.js'

export function shortlist(j, day) {
  const gate=jobEligibility(j)
  const issues=[...gate.blockers,...gate.unknown]
  if (!j.checked || j.checked>day || j.checked<j.captured || j.checked<j.date) issues.push('待复查原站日期')
  if (!j.diff?.trim()) issues.push('未记录原站差异')
  if (!j.expires) issues.push('未填复核有效期')
  else if(j.expires<day) issues.push('复核已过期')
  if(j.status!=='研究中') issues.push('不在投递准备阶段')
  if(!j.source?.trim()) issues.push('待核原始来源')
  if(!/2028|不限/.test(j.cohort)) issues.push('未确认适用届别')
  return [...new Set(issues)]
}

export function prompts(records) {
  return [...records].sort((a,b)=>Number(b.status==='本人确认')-Number(a.status==='本人确认')).slice(0,3).map((r,i)=>{
    const task = !r.source?.trim() ? '找到可展示的原件，标出页码或时间点'
      : r.kind==='演示'||r.status==='研究演示' ? '标明模拟范围，另找一份实际验证记录'
      : r.status!=='本人确认' ? '核对本人职责，向协作者确认能公开的范围'
      : '准备一处可复现细节，并说明不适用的条件'
    return {r,question:['其中哪一步由你本人完成？','用哪份原件能核对结果？','怎样验证这个结果可以复现？'][i],task}
  })
}
export function interviews(rows,role) {
  const cards=prompts(rows)
  return `<section class="panel"><h2>${esc(role||'当前筛选')} · 面试追问</h2>
  <p>按上方岗位方向筛选，优先展示本人确认的记录。${cards.length<3?'还缺 '+(3-cards.length)+' 条候选成果。':''}</p>
  <div class="interviews">${cards.map(({r,question,task},i)=>`<article>
  <small>0${i+1} · ${esc(r.status)}</small><h3>${esc(r.title)}</h3><strong>${question}</strong>
  <details><summary>核对贡献和边界</summary><p>${esc(r.contribution)}</p><p>边界　${esc(r.boundary)}</p></details>
  <p>准备　${task}</p></article>`).join('')}</div>
  <div class="toolbar"><button class="button secondary" type="button" id="taskSheet" ${cards.length?'':'disabled'}>下载追问与准备清单</button><a href="#/project/04">进入练习 →</a></div></section>`
}
export function journey(saved,projects,day) {
  const mostRecent=Object.keys(saved).filter(id=>projects.some(p=>p.id===id)&&Object.keys(saved[id]?.data||{}).length)
    .sort((a,b)=>String(saved[b].updatedAt).localeCompare(String(saved[a].updatedAt)))[0]
  const tasks=[['02','研究岗位','复查原站、确认要求',(saved['02']?.data?.jobs||[]).some(j=>!shortlist(j,day).length)],
    ['01','挑选成果','准备可追问的材料',(saved['01']?.data?.records||[]).some(r=>r.kind!=='演示'&&r.status==='本人确认'&&r.source?.trim())],
    ['04','练习回答','保存一次独立作答',!!saved['04']?.data?.attempts?.length]]
  const next=tasks.find(t=>!t[3])
  return `<section id="journey"><div class="panel-head"><h2>${next?'下一步 · '+next[1]:'三步都有记录，回头复查一次'}</h2>
    ${mostRecent?`<a class="button secondary" id="resumeLast" href="#/project/${mostRecent}">继续上次任务 · ${esc(projects.find(p=>p.id===mostRecent).name)}</a>`:''}</div>
    <p>按本机最近保存的记录提示。岗位、成果和练习需自行核对是否匹配。</p>
    <div class="interviews">${tasks.map(([id,name,action,done],i)=>`<a href="#/project/${id}" class="${next?.[0]===id?'due':''}"><small>0${i+1}　${done?'已有记录':'待准备'}</small><h3>${name} ↗</h3>${action}</a>`).join('')}</div></section>`
}

export function balance(option, profile, aid) {
  const months=Number(option.months)
  const target=Number(option.fee)+months*Number(profile.jobMonthly)
  return {target,delta:target-Number(aid),need:Math.max(0,Number(option.fee)+months*Number(profile.livingMonthly)-Number(aid)-Number(profile.budget))}
}
const cash=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})+' 元'
export function setupBalance(root,state) {
  const box=root.querySelector('#breakEven')
  const options=state.options.filter(o=>o.kind==='读研'&&!compareOption(o,state.profile).blockers.length)
  if(!options.length){box.innerHTML='<h2>同周期现金对比</h2><p>尚无可比较的读研候选，请先添加方向或检查资格拦截。</p>';return}
  box.innerHTML=`<h2>补助到多少，现金差额才为零？</h2><label>读研假设 <select id="pickPath">${options.map((o,i)=>`<option value="${i}">${esc(o.title)}</option>`).join('')}</select></label>
  <p id="assumptions"></p><label>整个学程的总补助（元）<input type="range" id="aid" min="0" step="any"></label>
  <output id="projection" aria-live="polite"></output><div class="toolbar"><button type="button" class="button" id="zero">试算持平点</button><button type="button" class="button secondary" id="normal">还原补助</button></div>
  <p class="muted">只比较同一时段的现金变化。两条路径生活费相同，抵消后持平补助为学费加同期工作收入。资金缺口另计已有预算。滑杆不会修改保存值。</p>`
  const get=id=>box.querySelector('#'+id),p=state.profile,slider=get('aid')
  let option
  function draw() {
    const {delta,target,need}=balance(option,p,slider.value)
    const message=Math.abs(delta)<.005?'两条路径现金持平':'读研比工作'+(delta>0?'少':'多')+cash(Math.abs(delta))
    get('projection').textContent=`补助 ${cash(slider.value)} · ${message} · 持平需 ${cash(target)} · 读研资金缺口 ${cash(need)}`
  }
  function select() {
    option=options[Number(get('pickPath').value)]
    slider.max=Math.max(1,Number(option.stipend),Math.ceil(balance(option,p,0).target*1.2))
    slider.value=option.stipend
    get('assumptions').textContent=`${compareOption(option,p).label} · ${option.months} 个月，学费 ${cash(option.fee)}，每月工作收入 ${cash(p.jobMonthly)}，每月生活费 ${cash(p.livingMonthly)}。`
    draw()
  }
  get('zero').onclick=()=>{slider.value=balance(option,p,0).target;draw()}
  get('normal').onclick=select
  get('pickPath').onchange=select
  slider.oninput=draw
  select()
}
