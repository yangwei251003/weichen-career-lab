"""Exercise the first twelve workflows against local examples in a fresh browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import argparse
from g5_browser import start_server

OUT = Path(__file__).resolve().parents[1] / 'test-results' / 'priority'
OUT.mkdir(exist_ok=True, parents=True)

def run(base):
    with sync_playwright() as w:
        b=w.chromium.launch()
        c=b.new_context(accept_downloads=True,viewport={'width':1360,'height':875},service_workers='block')
        p=c.new_page()
        p.set_default_timeout(4300)
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.on('dialog',lambda d:d.accept())
        p.goto(base)
        loc=p.locator
        def go(key):
            p.goto(base+'#/project/'+key)
            p.wait_for_function("k=>document.querySelector('.project-head')?.innerText.includes('PROJECT '+k)",arg=key)
            loc('#project-app form').first.wait_for(state='attached')
        def seed(key,module,fixture,code):
            p.evaluate("""async ({id,path,f})=>{
              const {createStore,today}=await import('./src/core.js');
              const {applications}=await import('./src/registry.js');
              const raw=(await import('./src/groups/'+path+'.js'))[f]; const data=typeof raw==='function'?raw:structuredClone(raw);
              """+code+"""
              createStore(id,applications[id].validate).save(data);
            }""",dict(id=key,path=module,f=fixture))
        def data(k):
            return p.evaluate("async id=>(await import('./src/core.js')).createStore(id).get()",k)
        def form(key,values):
            f=loc('[data-form="'+key+'"]')
            for n,v in values.items():
                ctrl=f.locator('[name="'+n+'"]')
                if ctrl.evaluate('e=>e.tagName')=='SELECT':ctrl.select_option(v)
                else:ctrl.fill(v)
            f.locator('button[type=submit]').click()
        def shot(key):
            assert not errors,errors
            t=loc('.desk').first
            expect(t).to_be_visible()
            for width in (375,1360):
                p.set_viewport_size(dict(width=width,height=850))
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(key,width)
                t.screenshot(path=OUT/f'{key}-{width}.png',animations='disabled')
            print('PASS',key,flush=True)
        def download(action):
            with p.expect_download()as f:loc('[data-action="'+action+'"]').click()
            return Path(f.value.path()).read_text(encoding='utf-8-sig')

        go('04')
        form('attempt',{'response':'第一版叙述','evidence':'口述练习','errors':'未说明任务频率'})
        p.reload()
        expect(loc('body')).not_to_contain_text('第一版叙述')
        loc('[data-action=answer]').click()
        expect(loc('[data-form=attempt] [name=response]')).to_be_focused()
        loc('[data-form=attempt] [name=response]').fill('修订叙述')
        loc('[data-card]').nth(1).click()
        assert not loc('[data-form=attempt] [name=response]').input_value()
        loc('[data-card]').first.click()
        assert loc('[data-form=attempt] [name=response]').input_value()=='修订叙述'
        form('attempt',{'evidence':'本次练习','errors':'待补现场观察'})
        expect(loc('.desk')).to_contain_text('第一版叙述')
        expect(loc('.desk')).to_contain_text('修订叙述')
        shot('04')
        seed('05','g1/seeds','decisionSeed',"data.decisions[0].reviewDate=today();data.decisions[0].choice='原有倾向仅供对照';")
        go('05')
        expect(loc('body')).not_to_contain_text('原有倾向仅供对照')
        form('independent',{'view':'目前更看重实际带教','fact':'新的岗位材料'})
        expect(loc('.desk')).to_contain_text('原有倾向仅供对照')
        shot('05')
        form('update',{'nextReview':'2099-09-10','reason':'需要再次核实','conclusion':'保留选择'})
        p.reload()
        expect(loc('body')).to_contain_text('目前更看重实际带教')
        assert data('05')['decisions'][0]['updates'][-1]['blind']['fact']=='新的岗位材料'
        go('09')
        report=download('cue')
        assert '风险提词单' in report and '<article>' in report
        loc('[data-action^="locate:"]').first.click()
        assert p.evaluate("document.activeElement.selectionEnd>document.activeElement.selectionStart")
        shot('09')
        seed('10','g2/logic','crmSeed',"""
        const item=data.opportunities[0];Object.assign(item,{kind:'真实授权',name:'合成测试项目',contact:'允许联系',authorization:'隔离测试',due:today()});
        data.opportunities.push({...item,id:'test2',name:'不应出现的记录',contact:'未确认'});
        """)
        go('10')
        expect(loc('.desk')).to_contain_text('合成测试项目')
        expect(loc('.desk')).not_to_contain_text('不应出现的记录')
        shot('10')
        loc('[data-action^=revoke]').click()
        p.reload()
        expect(loc('.desk')).not_to_contain_text('合成测试项目')
        go('15')
        expect(loc('.desk')).to_contain_text('等待接收')
        shot('15')
        loc('[data-action=queue-task]').first.click()
        expect(loc('[data-form=task] [name=title]')).to_be_focused()
        seed('19','g4/nengce','sampleRun19',"""
        const run=data;const state={version:1,runs:[run()],sessions:[{id:'ss',alias:'观察 A',role:'体验者',question:'为何停留？',finding:'无法辨认单位',negative:'表格没有显示单位',consent:'合成样例',nextStep:'标注单位',date:today(),type:'observation',status:'completed',kind:'sample'}],improvements:[]};
        createStore(id,applications[id].validate).save(state);return;
        """)
        go('19')
        loc('[data-action=link-negative]').first.click()
        assert loc('[name=evidenceIds]').first.is_checked()
        form('improvement',{'change':'每行注明单位'})
        expect(loc('.desk')).to_contain_text('每行注明单位')
        shot('19')
        go('24')
        loc('[data-priority-edit]').first.click()
        form('evidence',{'effect':'改变结论','hours':'0'})
        expect(loc('.desk')).to_contain_text('预计 0 小时')
        shot('24')
        go('26')
        assert '对方贡献' not in download('export-person')
        loc('[data-events]').check()
        assert '对方贡献' in download('export-person')
        assert not loc('[data-events]').is_checked()
        shot('26')
        seed('28','g6/logic','runwaySeed',"""data.input={cash:8000,protectedCash:0,living:1000,family:0,debt:0,income:0,recoverMonth:4,projectInitial:200,projectMonthly:500,bufferMonths:1,horizon:12,source:'仅合成试算'};""")
        go('28')
        initial=data('28')
        loc('[data-pause=monthly]').check()
        expect(loc('.desk')).to_contain_text('首次不足时间改变')
        assert initial==data('28')
        shot('28')
        go('32')
        loc('.desk summary').last.click()
        form('probe',{'assumption':'受访者愿意试用','cost':'50'})
        expect(loc('.desk')).to_contain_text('先验证')
        shot('32')
        loc('.desk summary').first.click()
        form('observe',{'observed':'两次均未预约'})
        p.reload()
        expect(loc('.desk')).to_contain_text('已复验')
        go('38')
        loc('[name=skipPreview]').select_option('b')
        assert '电学模拟体验站' in download('impact')
        assert not data('38')
        shot('38')
        go('40')
        loc('.desk summary').first.click()
        loc('[data-jump=trial]').first.click()
        assert loc('[data-form=trial] [name=needId]').input_value()=='n1'
        form('trial',{'task':'纸面走查','evidence':'模拟记录','result':'完成'})
        assert data('40')['trials'][-1]['needId']=='n1'
        loc('.desk summary').first.click()
        shot('40')
        assert not errors,errors
        b.close()

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--url')
    url=args.parse_args().url
    server=None
    if not url:server,url=start_server()
    try:run(url.rstrip('/')+'/')
    finally:
        if server is not None:server.terminate();server.wait(timeout=10)
