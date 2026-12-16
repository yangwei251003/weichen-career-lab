import {esc,uid,today,field,formValues,stat,badge,empty,table} from '../../core.js';
import {validate15,taskBlockers,handoffMarkdown} from './logic.js';
import {action,submit,kindBadge,blankAction,initial,wire,downloadReport} from './shared.js';
export function handoffQueues(tasks){
  return [tasks.filter(t=>!['ready','done'].includes(t.status)),tasks.filter(t=>t.status==='ready')].map(rows=>rows.map(t=>({
    ...t,waiting:taskBlockers(t,tasks),downstream:tasks.filter(next=>next.status!=='done' && next.deps.includes(t.id)).map(x=>x.title)
  })).sort((a,b)=>b.downstream.length-a.downstream.length || a.due.localeCompare(b.due)));
}
function queues(tasks){
  return `<section class="desk" data-desk="handoff"><div class="eyeline">交接队列 · 全项目</div><h2>下一步该找谁？</h2>
  <p class="quiet">已提交的交付物需要接收人验收。优先显示影响后续任务较多的交接。</p>
  <div class="pair">${handoffQueues(tasks).map((rows,i)=>`<div><h3>${i?'等待接收':'等待制作'} · ${rows.length}</h3>
  ${rows.map(t=>`<section class="line"><div><h3>${esc(t.title)}</h3><p>${i?'接收人':'负责人'} · ${esc((i?t.receiver:t.owner)||'待指定')}　${esc(t.due)}</p>
  ${t.blocker?`<p>卡点 · ${esc(t.blocker)}</p>`:''}
  ${t.waiting.length?`<p>正在等 · ${esc(t.waiting.join('、'))}</p>`:''}
  <p class="accent">${t.downstream.length?'影响 '+esc(t.downstream.join('、')):'无后续依赖'}</p></div>
  ${action(i?'查看并验收':'处理任务','queue-task',t.id)}</section>`).join('')||'<p>当前没有待办</p>'}</div>`).join('')}</div></section>`;
}
const taskStatuses={todo:'待开始',doing:'进行中',blocked:'主动阻塞',ready:'待接收验收',done:'已接收完成'};
export function seed15(){return {version:1,project:'无人机科普活动协作（模拟）',tasks:[
  ['g3-t1','明确教学目标','示例负责人','教学目标单','说清受众、知识目标和安全边界',[]],
  ['g3-t2','准备电学演示','示例助教A','电学演示材料','材料齐全，并完成现场复演',['g3-t1']],
  ['g3-t3','编制器材与场地清单','示例器材员','器材场地确认单','每一项有负责人和核验记录',['g3-t1']],
  ['g3-t4','执行科普活动','示例负责人','活动交付记录','按方案完成并记录现场问题',['g3-t2','g3-t3']],
  ['g3-t5','复盘与交接','示例负责人','活动复盘包','包含反馈、遗漏及下一次改进',['g3-t4']]
].map(([id,title,owner,deliverable,acceptance,deps])=>({id,title,owner,deliverable,acceptance,deps,due:'2027-01-09',scope:'仅模拟活动任务；不含真实学生资料或飞行作业授权',evidence:'',blocker:'',handoff:'',receiver:'',receipt:'',status:'todo',kind:'sample'}))};}
const newTask=()=>({id:'',title:'',owner:'杨炜晨',deliverable:'',acceptance:'',deps:[],due:today(),scope:'',evidence:'',blocker:'',handoff:'',receiver:'',receipt:'',status:'todo',kind:'personal'});
export const handoffApp={validate:validate15,mount(root,ctx){
  let state=initial(ctx.store,seed15,validate15),editing=null,filter='all';
  const save=next=>{validate15(next);ctx.store.save(next);state=next;};
  function render(){const edit=editing===null?null:state.tasks.find(t=>t.id===editing)||newTask(),blocked=state.tasks.filter(t=>t.status==='blocked'||taskBlockers(t,state.tasks).length),rows=state.tasks.filter(t=>filter==='all'||(filter==='blocked'?(t.status==='blocked'||taskBlockers(t,state.tasks).length):t.status===filter));
    root.innerHTML=`${edit?'':queues(state.tasks)}<section class="panel"><div class="panel-head"><div><h2>让别人只读任务卡，也能接着做</h2><p class="muted">沿用你的带队和任务拆解经验，明确唯一负责人、前置依赖、交付证据和接收结论。</p></div>${action('新建任务','new','','primary')}</div><form data-form="project" class="form-grid">${field('project','当前项目',state.project,{required:true})}<div>${submit('保存项目名')}</div></form><div class="stats">${stat('任务',state.tasks.length)}${stat('依赖 / 主动阻塞',blocked.length)}${stat('待接收',state.tasks.filter(t=>t.status==='ready').length)}${stat('已接收',state.tasks.filter(t=>t.status==='done').length)}</div><div class="toolbar">${action('导出交接包','export','','primary')}${blankAction()}</div></section>
    ${edit?`<section class="panel"><h3>${editing?'编辑任务与验收':'新建可执行任务'}</h3><form data-form="task" class="form-grid">${field('title','任务目标',edit.title,{required:true})}${field('owner','唯一主负责人',edit.owner,{required:true})}${field('due','截止日期',edit.due,{type:'date',required:true})}${field('status','当前状态',edit.status,{type:'select',options:Object.entries(taskStatuses).map(([value,label])=>({value,label}))})}${field('deliverable','交付物名称',edit.deliverable,{required:true,help:'同一共享成果须指定相同的主负责人'})}${field('acceptance','可观察的验收条件',edit.acceptance,{required:true})}${field('scope','允许范围与不做事项',edit.scope,{type:'textarea',required:true,wide:true})}<fieldset class="field wide"><legend>前置任务（必须先完成并接收）</legend><div class="checklist">${state.tasks.filter(t=>t.id!==edit.id).map(t=>`<label><input type="checkbox" name="deps" value="${esc(t.id)}" ${edit.deps.includes(t.id)?'checked':''}> ${esc(t.title)} · ${esc(taskStatuses[t.status])}</label>`).join('')||'<p class="muted">暂无其他任务</p>'}</div></fieldset>${field('evidence','交付证据 / 文件位置',edit.evidence,{type:'textarea',wide:true,help:'提交验收与完成前必须填写实际交付依据'})}${field('blocker','当前阻塞',edit.blocker,{type:'textarea'})}${field('handoff','接手说明 / 下一动作',edit.handoff,{type:'textarea'})}${field('receiver','实际接收人',edit.receiver)}${field('receipt','验收结论与日期',edit.receipt,{help:'完成前填写；这是本人记录，不是对方线上签名'})}<div class="toolbar">${submit('保存任务')}${action('取消','cancel')}</div></form></section>`:''}
    <section class="panel"><div class="panel-head"><h3>任务与依赖</h3><form data-form="filter" class="toolbar">${field('filter','显示',filter,{type:'select',options:[{value:'all',label:'全部任务'},{value:'blocked',label:'有阻塞'},{value:'ready',label:'待接收'},{value:'done',label:'已完成'}]})}${submit('筛选')}</form></div><div class="record-list">${rows.map(t=>{const deps=taskBlockers(t,state.tasks);return `<article class="record-card"><div class="toolbar">${kindBadge(t.kind)}${badge(taskStatuses[t.status],t.status==='done'?'good':'')}${deps.length?badge(`等${deps.length}项前置`,'warn'):''}${t.due<today()&&t.status!=='done'?badge('已过截止日','warn'):''}</div><h3>${esc(t.title)}</h3><p>负责：${esc(t.owner)} · 截止 ${esc(t.due)}</p><p><strong>交付：</strong>${esc(t.deliverable)}</p><p><strong>验收：</strong>${esc(t.acceptance)}</p><p class="small muted">范围：${esc(t.scope)}</p>${deps.length?`<p class="notice warning">等待：${esc(deps.join('、'))}</p>`:''}${t.evidence?`<p class="small">证据：${esc(t.evidence)}</p>`:''}${t.blocker?`<p>阻塞：${esc(t.blocker)}</p>`:''}${t.handoff?`<p>接续：${esc(t.handoff)}</p>`:''}${t.status==='done'?`<p class="notice">已记录接收：${esc(t.receiver)} · ${esc(t.receipt)}</p>`:''}<div class="toolbar">${action('编辑 / 提交 / 接收','edit',t.id)}${action('删除','delete',t.id,'danger')}</div></article>`;}).join('')||empty('当前没有任务，先写清楚目标和验收条件。')}</div></section>
    <section class="panel"><h3>交接可读性检查</h3>${state.tasks.length?table(['任务','前置任务','接手说明'],state.tasks.map(t=>[esc(t.title),esc(t.deps.map(id=>state.tasks.find(x=>x.id===id)?.title||id).join(' → ')||'无'),t.handoff?esc(t.handoff):badge('待补接手说明','warn')])):empty('新增任务后在这里查看依赖与接续缺口。')}<p class="small muted">软件不会把打卡次数当绩效。能否真正接手，需要让协作者阅读交接包并反馈。</p></section>`;
  }
  const cleanup=wire(root,ctx,(name,id)=>{
    if(name==='new'){editing='';render();return;}if(name==='edit'||name==='queue-task'){editing=id;render();if(name==='queue-task')root.querySelector('[data-form=task] [name=title]').focus();return;}if(name==='cancel'){editing=null;render();return;}
    if(name==='delete'){if(state.tasks.some(t=>t.deps.includes(id)))throw Error('其他任务仍依赖此任务，请先明确调整依赖');if(!ctx.confirm('删除此任务？可先导出交接包保留记录。'))return;save({...state,tasks:state.tasks.filter(t=>t.id!==id)});render();return;}
    if(name==='clear-samples'){if(!ctx.confirm('清除所有模拟任务？如果本人任务依赖示例，需先修改依赖。'))return;save({...state,tasks:state.tasks.filter(t=>t.kind!=='sample')});render();return;}
    if(name==='export')downloadReport(ctx,'团队项目交接包.md',handoffMarkdown(state,today()));
  },e=>{const v=formValues(e.target);if(e.target.dataset.form==='filter'){filter=v.filter;render();return;}if(e.target.dataset.form==='project'){save({...state,project:v.project.trim()});render();ctx.notify('项目名称已保存');return;}const old=state.tasks.find(t=>t.id===editing);const record={...(old||newTask()),...v,id:old?.id||uid(),deps:new FormData(e.target).getAll('deps')};const next={...state,tasks:old?state.tasks.map(t=>t.id===old.id?record:t):[...state.tasks,record]};save(next);editing=null;render();ctx.notify('任务已保存，依赖与验收条件已检查');});render();return cleanup;
}};
