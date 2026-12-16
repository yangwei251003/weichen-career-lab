import {esc,button} from '../../core.js';

export function cueLines(result){
  const groups=new Map();
  for(const finding of result.unresolved){
    const row=groups.get(finding.line) || {line:finding.line,text:finding.text,reasons:[],details:[]};
    if(!row.reasons.includes(finding.kind))row.reasons.push(finding.kind);
    if(!row.details.includes(finding.detail))row.details.push(finding.detail);
    groups.set(row.line,row);
  }
  return [...groups.values()].sort((a,b)=>(a.line||Infinity)-(b.line||Infinity)).map(r=>({
    ...r,action:!r.line?'检查全文':r.reasons.some(v=>v.includes('来源')||v.includes('日期'))?'先删去这句，核对来源再恢复':'删去绝对承诺，补上适用条件'
  }));
}
const label=r=>r.line?'第 '+r.line+' 段':'全篇';
export function cueBoard(result){
  const rows=cueLines(result);
  return `<section class="desk" data-desk="cue"><div class="eyeline">上台前 · 已保存的讲稿</div>
  <h2>${rows.length?'先处理这 '+rows.length+' 处风险':'没有未处理的规则提示'}</h2>
  <p class="quiet">按非空段落排序，同一句只提醒一次。规则检查不能证明事实准确。</p>
  ${rows.map(r=>`<div class="line"><div><h3>${label(r)} · ${esc(r.reasons.join('、'))}</h3><p>${esc(r.text)}</p><p class="accent">${r.action}</p>
    <details><summary>核对依据</summary>${r.details.map(d=>`<p>${esc(d)}</p>`).join('')}</details></div>${r.line?button('定位原句','locate:'+r.line,'secondary'):''}</div>`).join('')}
  ${rows.length>7?'<p class="rail">一页仅列最先出现的 7 处，余下请查看完整报告。</p>':''}
  <div class="toolbar">${button('下载单页提词单','cue')}<span class="quiet">本地 HTML · 可离线打印</span></div></section>`;
}
export function cuePrint(draft,result){
  const rows=cueLines(result),clip=(s,n)=>esc([...s].slice(0,n).join('')+([...s].length>n?'…':''));
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>演讲提词单</title><style>
  @page{size:A4;margin:15mm}body{max-width:175mm;margin:auto;padding:10px;font:11pt/1.5 sans-serif;color:#123b32;overflow-wrap:anywhere}
  p,h1{margin:0 0 6pt}h1{font-size:18pt}article{border-top:1px solid #acc1b6;padding:6pt 0;break-inside:avoid}strong{color:#943915}
  </style><h1>${clip(draft.title,30)}</h1><p>风险提词单 · 目标 ${esc(draft.minutes)} 分钟 · 依非空段落顺序</p>
  ${rows.slice(0,7).map(r=>`<article><b>${label(r)} · ${clip(r.reasons.join('、'),23)}</b><br>${clip(r.line?r.text:r.details.join(' '),54)}<br><strong>${r.action}</strong></article>`).join('')}
  <p>${rows.length>7?'另有 '+(rows.length-7)+' 处未列出，请回到完整报告。':rows.length?'摘录有截短，请对照原文。':'没有未处理的规则提示。'} 此单不代表事实已获核实。</p></html>`;
}

export function dueToday(items,day){
  return items.filter(o=>o.kind==='真实授权' && o.contact==='允许联系' && o.authorization?.trim() &&
    o.due===day && !['已成交','已结束'].includes(o.stage) && o.next?.trim());
}
export function inbox(items,day){
  const due=dueToday(items,day);
  return `<section class="desk" data-desk="today"><div class="eyeline">${esc(day)} · 今日跟进</div>
  <h2>${due.length?'今天有 '+due.length+' 项可以跟进':'今天没有已获许可的跟进'}</h2>
  <p class="quiet">只列今日到期、仍在进行的真实授权记录。请在编辑时单独核对联系许可。这里不会自动发送消息。</p>
  ${due.map(o=>`<div class="line"><div><h3>${esc(o.name)} · ${esc(o.owner)}</h3><p>${esc(o.next)}</p><p class="quiet">许可范围 · ${esc(o.authorization)}</p></div>
    ${button('查看机会','due-detail:'+o.id,'secondary')}${button('撤回联系许可','revoke:'+o.id,'danger')}</div>`).join('')}
  </section>`;
}
