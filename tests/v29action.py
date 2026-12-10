# v29 Runde 2: Wachen beim Sammeln/Fotos, Beute, Fahndung
import asyncio
from playwright.async_api import async_playwright
JS_ANS = """(()=>{const o=document.querySelector('.actOv');if(!o)return 'none';const bs=[...o.querySelectorAll('button')].filter(b=>!b.classList.contains('xQuit'));
  const nx=bs.find(b=>/Weiter|Fertig|Auslösen|📸|Foto/.test(b.textContent));if(nx){nx.click();return 'next'}const op=bs.filter(b=>!b.disabled&&!b.dataset.t);if(op.length){op[0].dataset.t=1;op[0].click();return 'opt'}return 'stuck'})()"""
async def answer(pg, n=30):
    for _ in range(n):
        if await pg.evaluate(JS_ANS) == 'none': return
        await pg.wait_for_timeout(150)
async def boot(b, name):
    pg = await b.new_page(viewport={'width':1024,'height':768}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('file:///home/claude/miami/dist/index.html')
    await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
    await pg.fill('#pname', name); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
    await pg.evaluate("NICECITY.renderer.setSize(64,48)")
    return pg, errs
async def collect_run(pg, mid, k, escape):
    await pg.evaluate("([m,k])=>{const N=NICECITY,G=N.gk,M=G.MIS.find(x=>x.id===m);G.setS(M,k+1);G.st(M).ad=[];N.mission.save.active='k_'+m;N.wanted.wanted=0;const P=N.state.player;P.x=M.steps[k].x;P.z=M.steps[k].z+1;}", [mid,k])
    await pg.wait_for_timeout(900)
    m0 = await pg.evaluate("NICECITY.mission.save.money")
    got = 0; guard_seen = False; caught = False
    for i in range(8):
        t = await pg.evaluate("(()=>{const r=NICECITY.gk.run();if(!r||!r.obj)return null;const q=r.obj.target();return q?[q.x,q.z]:null})()")
        if not t: break
        await pg.evaluate("([x,z])=>{const P=NICECITY.state.player;P.x=x;P.z=z}", t); await pg.wait_for_timeout(450)
        await answer(pg); got += 1
        await pg.wait_for_timeout(250)
        if await pg.evaluate("(()=>{const r=NICECITY.gk.run();return !!(r&&r.obj&&r.obj.guardOn&&r.obj.guardOn())})()"): guard_seen = True
        if not escape and guard_seen:
            for _ in range(30):
                if not await pg.evaluate("!!NICECITY.gk.run()"): caught = True; break
                await pg.wait_for_timeout(250)
            break
    await pg.wait_for_timeout(600)
    st = await pg.evaluate("([m,k])=>{const G=NICECITY.gk,M=G.MIS.find(x=>x.id===m);return {run:!!G.run(),done:(G.st(M).ad||[]).includes(k),money:NICECITY.mission.save.money,wanted:NICECITY.wanted.wanted}}", [mid,k])
    await answer(pg)
    await pg.evaluate("(()=>{const G=NICECITY.gk;document.querySelectorAll('.actOv').forEach(o=>o.remove());G.closeDlg();G.unbusy()})()")
    return {'m': mid, 'guard': guard_seen, 'caught': caught, 'loot': st['money'] - m0, **{k2: st[k2] for k2 in ('run','done','wanted')}}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for mid, k in [('rep',0),('iabwehr',0),('pbs',0),('hzucker',0),('mdruck',0)]:
            pg, errs = await boot(b, 'Act'+mid)
            print('schnell :', await collect_run(pg, mid, k, True))
            print('erwischt:', await collect_run(pg, mid, k, False), errs[:2])
            await pg.close()
        # Beute beim Schnappen eines Kuriers
        pg, errs = await boot(b, 'Kurier')
        r = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk,sl=t=>new Promise(r=>setTimeout(r,t)),M=G.MIS.find(x=>x.id==='obrech');G.setS(M,1);N.mission.save.active='k_obrech';
          const P=N.state.player;P.x=M.steps[0].x;P.z=M.steps[0].z+1;await sl(900);const m0=N.mission.save.money;
          for(let i=0;i<40&&G.run();i++){const t=G.run().obj.target();P.x=t.x+0.5;P.z=t.z;await sl(120)}
          await sl(300);return {loot:N.mission.save.money-m0,done:(G.st(M).ad||[]).includes(0)}})()""")
        print('Kurier:', r, errs[:2]); await b.close()
asyncio.run(main())
