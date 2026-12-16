import {controller,esc,field,button,badge,table,stat,empty,submit,num,select,formValues,uid,csv,formatNumber,reportDownload} from '../g2/shared.js';
import {runwaySeed,validateRunway,runway,runwayKeys,val} from './logic.js';
const money=v=>`¥${formatNumber(v)}`;
const monthText=v=>v===null?'观察期内未发生':v===0?'期初即发生':`第${v}个月`;
export function pauseScenario(d,scene,keys){
  const copy=structuredClone(d);
  if(keys.has('initial'))copy.input.projectInitial=0;
  if(keys.has('monthly'))copy.input.projectMonthly=0;
  copy.oneoffs=copy.oneoffs.filter((o,i)=>o.kind!=='项目'||!keys.has('extra-'+i));
  return runway(copy,scene);
}
function cashLines(fixed,trial) {
  const balances=[...fixed.rows,...trial.rows].map(r=>r.cash);
  const min=Math.min(0,...balances),max=Math.max(0,...balances),y=value=>104-92*(value-min)/(max-min||1);
  const points=rows=>rows.map((r,i)=>`${8+i*584/(rows.length-1)},${y(r.cash)}`).join(' ');
  return `<p class="quiet"><span class="key old">原方案（虚线）</span><span class="key">暂停后（实线）</span>期初 → 第 ${fixed.rows.length-1} 月</p>
  <svg class="chart" role="img" aria-label="两种情景现金余额走势，横线为零余额" viewBox="0 0 600 116" preserveAspectRatio="none">
  <path stroke="#89998d" stroke-width="1" d="M0 ${y(0)}h600"/>
  <polyline fill="none" points="${points(trial.rows)}" stroke="#176047" stroke-width="3" vector-effect="non-scaling-stroke"/>
  <polyline fill="none" points="${points(fixed.rows)}" stroke="#98451e" stroke-width="2" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/></svg>
  <details><summary>逐月比较余额</summary>${table(['月份','原方案','暂停后','相差'],fixed.rows.map((r,i)=>[r.month,money(r.cash),money(trial.rows[i].cash),money(trial.rows[i].cash-r.cash)]))}</details>`;
}
function stressView(d,scene,keys){
  const fixed=runway(d,scene),trial=pauseScenario(d,scene,keys);
  const options=[['initial','项目首笔支出',d.input.projectInitial],['monthly','每月项目费用',d.input.projectMonthly],
    ...d.oneoffs.flatMap((o,i)=>o.kind==='项目'&&o.month<=d.input.horizon?[[`extra-${i}`,`第 ${o.month} 月 · ${o.name}`,o.amount]]:[])].filter(x=>x[2]>0);
  const mark=(r,title)=>`<div><h3>${title} · 首次现金不足</h3><p class="big">${monthText(r.exhausted)}</p>
    <p>观察期末 · ${money(r.end)}</p><p class="quiet">跌破储备 · ${monthText(r.bufferBreach)}</p></div>`;
  return `<section class="desk" data-desk="cash"><div class="eyeline">可暂停支出 · ${esc(scene)} · ${d.input.horizon} 个月</div>
    <h2>暂停哪笔支出，能多撑一段时间？</h2>
    <p class="quiet">勾选模拟暂停。生活、家庭和债务支出照常计入。这个试算不会修改账目或导出原表。</p>
    ${options.map(([key,label,amount])=>`<label class="tick"><input type="checkbox" data-pause="${key}" ${keys.has(key)?'checked':''}>${esc(label)} · ${money(amount)}</label>`).join('')||'<p class="rail">当前观察期内没有可暂停的项目支出。</p>'}
    <div aria-live="polite"><div class="pair">${mark(fixed,'原方案')}${mark(trial,'暂停后')}</div>
    ${cashLines(fixed,trial)}<p class="accent">期末现金变化 +${money(trial.end-fixed.end)} · ${fixed.exhausted!==trial.exhausted?'首次不足时间改变':'观察期内首次不足时间未变'}</p></div>
    <p class="quiet">在观察期内没有出现现金不足，不能推断观察期外的情况。切换情景或更新账目后复位。</p>
  </section>`;
}
export function mountRunway(root,ctx){const c=controller(root,ctx,runwaySeed,validateRunway);let scene='全程无收入';
  c.on('change',e=>{
    if(!e.target.matches('[data-pause]'))return;
    const keys=new Set([...root.querySelectorAll('[data-pause]:checked')].map(el=>el.dataset.pause));
    const key=e.target.dataset.pause;
    e.target.closest('.desk').outerHTML=stressView(c.get(),scene,keys);
    root.querySelector(`[data-pause="${key}"]`)?.focus({preventScroll:true});
  });
  c.render=()=>{const d=c.get(),i=d.input||{},r=d.input?runway(d,scene):null,all=d.input?['稳定收入','收入暂时中断','全程无收入'].map(s=>({name:s,...runway(d,s)})):[];root.innerHTML=`${r?stressView(d,scene,new Set()):`<section class="desk"><div class="eyeline">支出试算</div><h2>哪些项目开销可以先暂停？</h2>
  <p>填写自己的月支出和项目投入后，在这里逐笔开关，对照余额曲线。可用虚构数字试算，原始账目只存在浏览器。</p>
  ${button('填写试算条件','input-cash')}</section>`}<div class="notice">先守住生活，再决定项目投入。这里默认没有你的收入或本金数字；只有保存你自己确认的输入后才计算。资料留在当前浏览器，不连接银行。</div>
    <div class="grid-2"><section class="panel"><h2>我的现金与责任</h2><form data-form="cash" class="form-grid">${num('cash','当前现金总额（元）',i.cash??'')}${num('protectedCash','不可动用资金（元）',i.protectedCash??'')}${num('living','每月必要生活费（元/月）',i.living??'')}${num('family','每月家庭责任（元/月）',i.family??'')}${num('debt','每月必须偿付（元/月）',i.debt??'')}${num('income','确定的月到账收入（元/月）',i.income??'')}${num('projectInitial','项目期初一次性支出（元）',i.projectInitial??'')}${num('projectMonthly','项目持续支出（元/月）',i.projectMonthly??'')}${num('bufferMonths','希望保留的必要支出月数',i.bufferMonths??'',{max:60,step:1})}${num('recoverMonth','中断情景：恢复收入的月份',i.recoverMonth??'',{min:1,max:121,step:1})}${num('horizon','观察期（月）',i.horizon??'',{min:1,max:120,step:1})}${field('source','输入核对日期、依据与不确定性',i.source||'',{type:'textarea',required:true,wide:true})}${submit('保存我的输入并计算')}</form><p class="small muted">不把奖金、口头承诺或预计订单当确定到账。不可动用资金在情景计算中始终排除。</p></section>
    <section class="panel"><h2>一次性支出单独列出</h2><form data-form="oneoff" class="form-grid">${field('name','支出事项','',{required:true})}${num('amount','金额（元）','')}${num('month','发生月（0=期初）','',{max:120,step:1})}${select('kind','用途','生活',['生活','项目'])}${submit('添加一次性支出')}</form>${d.oneoffs.length?table(['事项','用途','发生月','金额','操作'],d.oneoffs.map(o=>[esc(o.name),esc(o.kind),o.month,esc(money(o.amount)),button('删除',`remove:${o.id}`,'danger')])):empty('学费、搬迁、设备采购等只计一次，不混入每月生活费。')}<p class="small muted">超出当前观察期的项目仍保留，但不进入当前时间线。</p></section></div>
    ${r?`<section class="panel"><h2>先看能动用多少</h2><div class="stats">${stat('可动用现金',money(r.available),'现金总额 − 不可动用资金')}${stat('必要支出',`${money(r.essential)}/月`,'生活 + 家庭 + 必须偿付')}${stat('生活储备目标',money(r.threshold),`${i.bufferMonths}个月必要支出`)}${stat('试错支出上限演练',`0 — ${money(r.trialCap)}`,'仅从现有现金扣除生活储备与储备期一次性生活支出')}</div><p class="notice warning">这个上限没有计入未来收入，也不是建议花完的金额。已有项目投入、持续亏损和不可预见支出都会占用它；应结合下方时间线决定是否缩减投入。</p><p>仅按必要月支出估算、尚未扣项目和一次性支出时，零收入可覆盖：<strong>${r.noIncomeCoverage===null?'必要月支出为0，无法给出有意义的覆盖月数':`${formatNumber(r.noIncomeCoverage,1)}个月`}</strong>。</p></section>
    <section class="panel"><h2>三条现金路径</h2>${table(['收入情景','期末可动用现金','首次低于生活储备','首次现金不足'],all.map(x=>[esc(x.name),esc(money(x.end)),esc(monthText(x.bufferBreach)),esc(monthText(x.exhausted))]))}<p class="small muted">计算继续展示支出，不会悄悄假设你在现金不足时停止项目或获得借款。金额小于0表示这个假设路径不可由当前现金支撑。</p></section>
    <section class="panel"><div class="panel-head"><h2>按月复算</h2><div class="toolbar">${button('导出全部情景报告','report','secondary')}${button('导出当前时间线CSV','csv','secondary')}</div></div><form data-form="scene" class="form-grid">${select('scene','显示情景',scene,['稳定收入','收入暂时中断','全程无收入'])}${submit('查看')}</form>${table(['月份','到账收入','全部支出','可动用现金'],r.rows.map(x=>[x.month,esc(money(x.income)),esc(money(x.expense)),`${esc(money(x.cash))} ${x.cash<0?badge('现金不足','warn'):x.cash<r.threshold?badge('低于储备','warn'):''}`]))}<h3>需要重新决策的触发点</h3><ul><li>低于本人设定生活储备：${esc(monthText(r.bufferBreach))}，检查缩减项目与恢复收入的动作。</li><li>可动用现金不足：${esc(monthText(r.exhausted))}，当前路径需要改变，不能靠软件默认新增收入。</li><li>实际收入、必要责任或项目成本变化时，重新录入核对。</li></ul></section>`:`<section class="panel">${empty('尚未填写个人现金。不输出财务安全结论；先把现金、生活责任、项目投入分别填清楚。')}</section>`}`;};
  c.on('submit',e=>{e.preventDefault();const f=e.target;if(!f.reportValidity())return;const x=formValues(f);if(f.dataset.form==='cash'){const input={source:x.source};runwayKeys.forEach(k=>input[k]=val(x[k],k));c.change(d=>{d.input=input;});}if(f.dataset.form==='oneoff')c.change(d=>d.oneoffs.push({id:uid(),name:x.name,amount:val(x.amount,'金额'),month:val(x.month,'发生月'),kind:x.kind}));if(f.dataset.form==='scene')scene=x.scene;ctx.notify('已按本人输入更新');c.render();});
  c.on('click',e=>{const a=e.target.closest('[data-action]')?.dataset.action;if(!a)return;const[k,id]=a.split(':'),d=c.get();if(k==='input-cash'){root.querySelector('[name=cash]').focus();return;}if(k==='remove'&&ctx.confirm('删除这笔一次性支出？'))c.change(s=>{s.oneoffs=s.oneoffs.filter(x=>x.id!==id);});if(k==='report'){const report=['# 个人现金与项目承受力 · 本人输入演练',`输入依据：${d.input.source}`,'## 本人输入',...Object.entries(d.input).map(([k,v])=>`${k}：${v}`),'## 一次性支出',...d.oneoffs.map(o=>`${o.name} ${o.kind} 第${o.month}月 ${o.amount}元`),...['稳定收入','收入暂时中断','全程无收入'].flatMap(s=>{const r=runway(d,s);return [`## ${s}`,`生活储备${r.threshold}元；上限演练${r.trialCap}元；储备触发${monthText(r.bufferBreach)}；现金不足${monthText(r.exhausted)}`,...r.rows.map(x=>`第${x.month}月：收入${x.income}，支出${x.expense}，余额${x.cash}`)];}),'仅基于本人手工输入，不含投资收益、贷款或自动银行读取。'].join('\n\n');return reportDownload(ctx,'个人现金情景',report);}if(k==='csv'){const r=runway(d,scene);return ctx.download('个人现金时间线.csv',csv([['情景',scene],['月','收入元','支出元','可动用现金元'],...r.rows.map(x=>[x.month,x.income,x.expense,x.cash])]),'text/csv;charset=utf-8');}c.render();});c.render();return c.done();}
