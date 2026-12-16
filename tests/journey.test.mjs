import {test} from 'node:test'
import assert from 'node:assert/strict'
import {balance,shortlist,journey,prompts,setupBalance} from '../src/groups/g1/journey.js'
import {validateJobs} from '../src/groups/g1/logic.js'
import {jobsSeed,compareSeed} from '../src/groups/g1/seeds.js'

test('existing backups can be read but unreviewed jobs are excluded',()=>{
  validateJobs({jobs:jobsSeed})
  const day='2026-12-16'
  for(const j of jobsSeed)assert.ok(shortlist(j,day).length)
  const reviewed={...jobsSeed[0],cohort:'2028届',hard:'符合',status:'研究中',evidence:'A,B',checked:day,expires:day,diff:'条件不变'}
  assert.deepEqual(shortlist(reviewed,day),[])
  for(const change of [{checked:'2026-12-17'},{diff:' '},{status:'已结束'},{cohort:'2027届'},{expires:''}]){
    assert.ok(shortlist({...reviewed,...change},day).length)
  }
  assert.ok(shortlist(reviewed,'2026-12-17').includes('复核已过期'))
  assert.throws(()=>validateJobs({jobs:[{...reviewed,expires:'2026-12-15'}]}))
  assert.throws(()=>validateJobs({jobs:[{...reviewed,checked:'2026-02-30'}]}))
})
test('break-even and shortfall use separate baselines',()=>{
  const o=compareSeed.options[0],p=compareSeed.profile
  assert.deepEqual(balance(o,p,18000),{target:240000,delta:222000,need:18000})
  assert.equal(balance(o,p,240000).delta,0)
  assert.equal(balance(o,{...p,livingMonthly:9000},240000).delta,0)
  assert.ok(balance(o,p,245000).delta<0)
  const panel={}
  setupBalance({querySelector:()=>panel},{options:[],profile:p})
  assert.match(panel.innerHTML,/尚无可比较/)
})
test('prompt count follows evidence, no invented achievements',()=>{
  assert.deepEqual(prompts([]),[])
  assert.equal(prompts([{}]).length,1)
  const demo={kind:'演示',source:'例'}
  const cards=prompts([demo,demo,demo,{status:'本人确认'}])
  assert.equal(cards.length,3)
  assert.match(cards[0].task,/原件/)
  assert.match(cards[1].task,/模拟/)
})
test('resume only uses last nonempty saved project and does not expose content',()=>{
  const html=journey({'01':{data:{records:[]},updatedAt:'2026-01-01'},'02':{data:{},updatedAt:'2026-01-02'},'03':{data:{note:'unlisted text'},updatedAt:'2026-01-03'}},[{id:'01'},{id:'03',name:'比较'}],'2026-12-16')
  assert.match(html,/resumeLast" href="#\/project\/03/)
  assert.ok(!html.includes('unlisted text'))
})
