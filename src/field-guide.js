// A small illustrated field guide. The diagrams are decorative and contain no user values.
const entries={
  '01':['面试证据','挑选三条可追问的成果','sheet'],
  '02':['岗位复查','区分历史快照和当前机会','steps'],
  '03':['路径试算','找到两条路径的持平点','notes'],
  '04':['回忆与复测','从记忆里作答','notes'],
  '05':['决策回看','写下今天的判断','notes'],
  '09':['演示准备','检查上台时的风险','sheet'],
  '10':['客户协作','看今天可以联系谁','steps'],
  '15':['任务流转','找到当前交接人','steps'],
  '19':['行业验证','追踪一条负反馈','sheet'],
  '24':['市场研究','安排下一次取证','map'],
  '26':['合作备忘','核对待兑现承诺','notes'],
  '28':['现金试算','比较不同支出情景','plot'],
  '32':['机会验证','从停止条件倒推试验','plot'],
  '38':['路线推演','比较删站前后时间','map'],
  '40':['物料追踪','定位待核实的投入','steps']
};
const drawings={
  notes:`<g transform="rotate(-10 151 87)"><path fill="#b5d5bc" d="M67 34h178v115H67z"/><path fill="#fffae7" d="M58 23q49-9 95 8 49-17 88-5v111q-46-8-88 5-55-14-95-5z"/>
    <path d="M153 31v111M76 52q36-5 60 3M76 68q36-5 60 3M76 84q36-5 53 2M171 53l47-5M171 68l40-4M171 84l44-4M171 100l23-2" stroke="#93b6a3" stroke-width="3" fill="none"/>
    <path fill="#d56c32" d="M191 21h13v34l-7-6-6 7z"/><path d="M73 109q10-13 27-5t34 4" stroke="#e28a47" stroke-width="4" fill="none"/></g>
    <g transform="rotate(31 233 106)"><path d="M225 37h15v98l-8 19-7-19z" fill="#f4c064"/><path d="M225 47h15v6h-15zM228 141h9l-5 13z" fill="#153e34"/></g>`,
  sheet:`<path d="M57 31h178v113H57z" fill="#e0ab5d" transform="rotate(9 143 82)"/><g transform="rotate(-7 144 87)">
    <rect x="64" y="20" width="166" height="128" rx="6" fill="#fff8e4"/><path d="M84 44h55M84 113h99" stroke="#275848" stroke-width="6"/>
    <path d="M84 66h119M84 80h110M84 96h74" stroke="#99bbaa" stroke-width="4"/><path stroke="#c45b29" stroke-width="5" d="M110 85h43"/>
    <circle cx="194" cy="79" r="28" fill="#f2c989" fill-opacity=".45" stroke="#124b3e" stroke-width="6"/><path d="M215 100l30 35" stroke-width="10" stroke="#154237"/></g>`,
  steps:`<path d="M69 51h76v64h81M145 51h71" stroke="#b9d6b7" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <g fill="#fef9e6"><rect x="34" y="22" width="76" height="54" rx="7"/><rect x="183" y="26" width="80" height="52" rx="7"/><rect x="175" y="97" width="76" height="53" rx="7" fill="#edbb6d"/></g>
    <path d="M49 40h45M49 53h27M198 45h49M198 58h27M190 117h46M190 130h32" stroke="#457464" stroke-width="4"/>
    <circle cx="145" cy="51" r="10" fill="#e7a353"/><path d="M67 94v42M46 115h42" stroke="#bad7bb" stroke-width="3"/><circle cx="67" cy="115" r="16" stroke="#bad7bb" fill="none" stroke-width="2"/>`,
  map:`<g transform="rotate(-6 150 85)"><path d="M43 37l71-16 65 20 72-17v110l-72 16-65-21-71 18z" fill="#f7f2dc"/><path d="M114 21l65 20v109l-65-21z" fill="#c4dcb9"/>
    <path d="M68 116q8-67 55-33t73-1l32-30" fill="none" stroke="#bf592b" stroke-width="4" stroke-dasharray="7 5"/>
    <g fill="#1b5243" stroke="#f7f2dc" stroke-width="3"><circle cx="68" cy="116" r="8"/><circle cx="123" cy="83" r="8"/><circle cx="196" cy="82" r="8"/></g><circle cx="228" cy="52" r="12" fill="#e99743"/></g>`,
  plot:`<g transform="rotate(-5 145 87)"><rect x="43" y="22" width="206" height="124" rx="9" fill="#fff8e4"/>
    <path d="M65 48h163M65 72h163M65 96h163M65 120h163M91 43v85M129 43v85M167 43v85M205 43v85" stroke="#d2decb" stroke-width="2"/>
    <path d="M65 56l48 20 42 23 40-6 33 31" fill="none" stroke="#c45b29" stroke-width="4" stroke-dasharray="7 4"/>
    <path d="M65 56l48 20 42-27 40 12 33-22" fill="none" stroke="#265d4b" stroke-width="5"/>
    <circle cx="113" cy="76" r="10" fill="#f3bf6c" stroke="#265d4b" stroke-width="3"/></g>`
};
export function guideTitle(id,meta,esc){
  const item=entries[id];
  if(!item)return `<div class="eyebrow">PROJECT ${id} / ${esc(meta.categoryName)}</div><h1>${esc(meta.name)}</h1><p>${esc(meta.problem)}</p>`;
  const [topic,goal,drawing]=item;
  return `<div class="field-guide">
    <div><div class="field-topic"><span class="folio">PROJECT ${id}</span> ${esc(meta.categoryName)}　/　${topic}</div>
    <h1>${esc(meta.name)}</h1>
    <a href="#project-app" data-local-jump>${goal}　↓</a></div>
    <svg aria-hidden="true" focusable="false" viewBox="0 0 290 170">${drawings[drawing]}</svg>
  </div>`;
}
