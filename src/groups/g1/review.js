import {esc,button,field} from '../../core.js';

export function attemptsFor(state,id){
  return state.attempts.filter(a=>a.cardId===id).sort((a,b)=>a.date.localeCompare(b.date));
}

export function compareAttempts(state,card,saved){
  const history=attemptsFor(state,card.id);
  const latest=history.at(-1);
  if(!latest)return `<section class="desk" data-review="practice"><div class="eyeline">首次练习 · ${esc(card.title)}</div>
  <h2>${esc(card.prompt)}</h2><p class="quiet">先试着说一遍，记录回答和证据，再与参考要点比较。下次练习会收起旧答案。</p>
  ${button('写下第一次回答','write-now')}</section>`;
  if(!saved) return `<section class="desk" data-review="practice">
    <div class="eyeline">独立复测 · ${history.length} 次记录</div>
    <h2>不看上次答案，你会怎样解释？</h2>
    <p>先写本次答案，再展开参考。保存后将两次回答并排查看，找出仍然遗漏的内容。</p>
    <div class="toolbar">${button('去作答','write-now')}${button('只回顾历史，退出盲测','history','secondary')}</div></section>`;
  const current=history.find(x=>x.id===saved)||latest;
  const last=history.filter(x=>x.id!==current.id && x.date<=current.date).at(-1);
  function attempt(a,title){
    return `<div><h3>${title} · ${esc(a.date)}</h3><p class="reading">${esc(a.response)}</p><p class="accent">${esc(a.result)}</p>
      <p>遗漏与修正</p><p class="reading">${esc(a.errors||'尚未记录')}</p><p class="quiet">反馈 · ${esc(a.feedback||'待补充')}</p></div>`;
  }
  return `<section class="desk" tabindex="-1" data-review="practice"><div class="eyeline">复测手记 · ${esc(card.title)}</div>
    <h2>这一次，哪些地方还会卡住？</h2><div class="pair">
    ${last?attempt(last,'上一次'):'<div><h3>参考要点</h3><p>'+esc(card.answer)+'</p></div>'}
    ${attempt(current,'本次记录')}</div><p class="rail">下次复测 · ${esc(current.nextDate)}　${esc(current.errors||'请对照验收动作，再独立演示一次。')}</p>
    ${button('收起答案，重新练习','retry')}</section>`;
}
export function isDue(r,day){
  const date=r?.updates.at(-1)?.nextReview||r?.reviewDate;
  return Boolean(date && date<=day && r.status!=='已撤回');
}
export function question(r,draft){
  return `<section class="desk" data-review="decision"><div class="eyeline">独立复核 · ${esc(r.updates.at(-1)?.nextReview||r.reviewDate||'本次主动回看')}</div>
  <h2>${esc(r.title)}</h2><p>原判断已折起。假设今天第一次做这项选择，哪些事实会决定你的答案？</p>
  <form data-form="independent" class="form-grid">
  ${field('view','此刻的判断及理由',draft?.view,{type:'textarea',wide:true,required:true})}
  ${field('fact','新获得的事实和来源，若没有请写明',draft?.fact,{type:'textarea',wide:true,required:true})}
  <div class="toolbar"><button class="button" type="submit">锁定本次判断并对照</button>${button('仅查看旧档','skip-blind','secondary')}</div>
  </form><p class="quiet">本次草稿暂存在当前页面。追加复盘后，原始判断和本次盲写将一并保留。</p></section>`;
}
export function compareDecision(r,draft){
  if(!draft)return '';
  return `<section class="desk" tabindex="-1" data-review="compare"><div class="eyeline">复核对照</div><h2>什么新事实改变了判断？</h2>
  <div class="pair"><div><h3>复核前</h3><p class="reading">${esc(r.updates.at(-1)?.conclusion||r.choice)}</p><p class="quiet">原定改变条件</p><p>${esc(r.changeWhen)}</p></div>
  <div><h3>独立判断</h3><p class="reading">${esc(draft.view)}</p><p class="quiet">新信息</p><p class="reading">${esc(draft.fact)}</p></div></div>
  ${button('写下比较后的结论','write-review')}</section>`;
}
