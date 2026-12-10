# v29: Gangster-Aktionen (Zerlegen, Lager-Brand) automatisch durchspielen
import asyncio, json
from playwright.async_api import async_playwright
JS_ANS = """(()=>{const o=document.querySelector('.actOv');if(!o)return 'none';const bs=[...o.querySelectorAll('button')].filter(b=>!b.classList.contains('xQuit'));
  const nx=bs.find(b=>/Weiter|Fertig|Nochmal/.test(b.textContent));if(nx){nx.click();return 'next'}const op=bs.filter(b=>!b.disabled&&!b.dataset.t);if(op.length){op[0].dataset.t=1;op[0].click();return 'opt'}return 'stuck'})()"""
async def answer(pg, n=30):
    for _ in range(n):
        if await pg.evaluate(JS_ANS) == 'none': return
        await pg.wait_for_timeout(120)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':768}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Gangster'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        await pg.evaluate("NICECITY.renderer.setSize(64,48)")
        for mid, k in [('zell',1),('nsucht',0),('hdoping',0),('hstress',0),('omangrove',0),('epi',0)]:
            await pg.evaluate("([m,k])=>{const N=NICECITY,G=N.gk,M=G.MIS.find(x=>x.id===m);G.setS(M,k+1);N.mission.save.active='k_'+m;N.wanted.wanted=0;const P=N.state.player;P.x=M.steps[k].x;P.z=M.steps[k].z+1;}", [mid,k])
            await pg.wait_for_timeout(900)   # startet beim Ankommen
            r = await pg.evaluate("([m,k])=>{const N=NICECITY,G=N.gk,run=G.run();if(!run)return {err:'kein run'};const tg=N.state.extra.filter(t=>t.hit&&'broken' in t);let hits=0;for(const t of tg){for(let i=0;i<20&&!t.broken;i++){t.hit('fist');hits++}}return {targets:tg.length,hits,allBroken:tg.every(t=>t.broken),wanted:N.wanted.wanted}}", [mid,k])
            # zu jedem Trümmerteil laufen und Karte beantworten
            for i in range(8):
                pos = await pg.evaluate("(()=>{const t=NICECITY.state.extra.find(t=>'broken' in t&&t.broken&&!t.read);return t?[t.x,t.z]:null})()")
                if not pos:
                    # bereits alle gelesen? dann kann extra schon leer sein
                    break
                await pg.evaluate("([x,z])=>{const P=NICECITY.state.player;P.x=x+0.8;P.z=z}", pos); await pg.wait_for_timeout(500)
                await answer(pg)
                await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(800)
            st = await pg.evaluate("([m,k])=>{const G=NICECITY.gk,M=G.MIS.find(x=>x.id===m);return {run:!!G.run(),actDone:(G.st(M).ad||[]).includes(k)}}", [mid,k])
            await answer(pg)  # Nachkarten / Lernansicht-Fragen werden hier nicht vollständig gespielt
            await pg.evaluate("(()=>{const G=NICECITY.gk;document.querySelectorAll('.actOv').forEach(o=>o.remove());G.closeDlg();G.unbusy()})()")
            print(mid, r, st)
        for mid, k, crates, fuse in [('nzelle',0,[[-104,247],[-112,248],[-113,239],[-103,238]],[-108.4,243.1]),('ierreger',1,[[124,304],[116,305],[125,295]],[120,300])]:
            await pg.evaluate("([m,k,f])=>{const N=NICECITY,G=N.gk,M=G.MIS.find(x=>x.id===m);G.setS(M,k+1);N.mission.save.active='k_'+m;N.wanted.wanted=0;const P=N.state.player;P.x=f[0];P.z=f[1];G.startAct(m,k)}", [mid,k,fuse])
            await pg.wait_for_timeout(400); cardsSeen=0
            for c in crates:
                await pg.evaluate("([x,z])=>{const P=NICECITY.state.player;P.x=x;P.z=z}", c); await pg.wait_for_timeout(400)
                if await pg.evaluate("!!document.querySelector('.actOv')"): cardsSeen+=1
                await answer(pg); await pg.wait_for_timeout(200)
            await pg.evaluate("([x,z])=>{const P=NICECITY.state.player;P.x=x;P.z=z}", fuse); await pg.wait_for_timeout(500)
            mid_state = await pg.evaluate("(()=>({run:!!NICECITY.gk.run(),wanted:NICECITY.wanted.wanted}))()")
            await pg.evaluate("([x,z])=>{const P=NICECITY.state.player;P.x=x+30;P.z=z}", fuse); await pg.wait_for_timeout(700)
            st = await pg.evaluate("([m,k])=>{const G=NICECITY.gk,M=G.MIS.find(x=>x.id===m);return {run:!!G.run(),actDone:(G.st(M).ad||[]).includes(k)}}", [mid,k])
            await answer(pg)
            await pg.evaluate("(()=>{const G=NICECITY.gk;document.querySelectorAll('.actOv').forEach(o=>o.remove());G.closeDlg();G.unbusy()})()")
            print(mid, {'cardsSeen': cardsSeen, **mid_state}, st)
        print('ERRORS', errs[:5]); await b.close()
asyncio.run(main())
