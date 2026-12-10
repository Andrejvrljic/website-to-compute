# v54: Sonderakte Erwachsenwerden – ausgeblendet ohne Freigabe; mit #erwachsen: Rätsel + drei Lernansichten in beiden Modi durchspielen
import asyncio, re
from playwright.async_api import async_playwright
import sys
ONLY=sys.argv[1] if len(sys.argv)>1 else None
def LABSEL(a,b,c_):
    L=[('lab_puberty',a),('lab_cycle',b),('lab_contra',c_)]
    return [x for x in L if not ONLY or x[0]==ONLY]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        print('OHNE Freigabe:', await pg.evaluate("({erwOn:NICECITY.K.ERW_ON, inMIS:NICECITY.gk.MIS.filter(m=>['epub','ezyklus','everhuet'].includes(m.id)).length, inSubj:NICECITY.K.SUBJECTS.some(s=>s.id==='erw')})"))
        await pg.goto('file:///home/claude/miami/dist/index.html#erwachsen'); await pg.reload()
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Zelle'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev = pg.evaluate
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'erw');for(const m of N.gk.MIS.filter(m=>['epub','ezyklus','everhuet'].includes(m.id)))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>['epub','ezyklus','everhuet'].includes(m.id)))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {ewMissions:N.gk.MIS.filter(m=>['epub','ezyklus','everhuet'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.SUBJECTS.find(s=>s.id==='erw').chapters.length}})()"""))
        async def chip(t):
            await pg.locator('.actOv .labW button').filter(has_text=re.compile('^'+re.escape(t)+'$')).first.click(); await pg.wait_for_timeout(90)
        async def setr(v): await ev(f"(()=>{{const r=document.querySelector('.actOv .labW input[type=range]');r.value={v};r.oninput()}})()"); await pg.wait_for_timeout(150)
        async def answer():
            for _ in range(6):
                if not await ev("!!document.querySelector('.actOv .dQ .opt:not([disabled])')"): break
                n = await pg.locator('.actOv .dQ .opt').count()
                for i in range(n):
                    o = pg.locator('.actOv .dQ .opt').nth(i)
                    if await o.is_disabled(): continue
                    await o.click(); await pg.wait_for_timeout(80)
                    if await ev("!!document.querySelector('.actOv .dQ .ex.good')"): break
                await pg.locator('.actOv .dQ .pb.main').click(); await pg.wait_for_timeout(150)
        async def run(track, name, script):
            await ev(f"NICECITY.K.setTrack('{track}','erw');window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
            await ev(f"NICECITY.gk.lab('{name}',()=>{{window.__done=true}})"); await pg.wait_for_timeout(300)
            try: await script(track)
            except Exception as e: print(name, 'SCRIPT-ERR', str(e)[:150])
            chk = await ev("[...document.querySelectorAll('.actOv .chk')].map(e=>(e.classList.contains('ok')?'+':'-')).join('')")
            qn = await ev("document.querySelectorAll('.actOv .dQ .opt').length")
            await pg.screenshot(path=f'/home/claude/shots/lab_{name}_{track}.png')
            await answer(); await pg.wait_for_timeout(250)
            print(track, name, chk, 'Fragen' if qn else 'KEINE-FRAGEN', 'fertig' if await ev('window.__done') else 'NICHT-FERTIG')
        async def chipn(t,n):
            await pg.locator('.actOv .labW button').filter(has_text=re.compile('^'+re.escape(t)+'$')).nth(n).click(); await pg.wait_for_timeout(90)
        async def puberty(t):
            ans = [False,False,True,False,False]+([True,True] if t=='profi' else [])
            for v in ans: await chip('✅ Fakt' if v else '❌ Mythos')
            await chip('13 Jahre')
        async def cycle(t):
            for _ in range(13): await chip('Tag ▶')
            await chip('📍 Hier ist der Eisprung!')
            await chip('35 Tage')
            for _ in range(20): await chip('Tag ▶')
            await chip('📍 Hier ist der Eisprung!')
            await chip('Nein – er kann schwanken' if t=='klein' else 'Nein – der Eisprung verschiebt sich, und Spermien überleben mehrere Tage')
        async def contra(t):
            for p_,v in [('Packung A','👍 sicher'),('Packung B','👎 nicht verwenden'),('Packung C','👎 nicht verwenden')]: await chip(p_); await chip(v)
            await chipn('Kondom',0)
            if t=='profi': await chipn('Kalendermethode',1)
            else: await chip('Ich selbst – ohne Druck')
        for t in ['profi','klein']:
            [await run(t,n_,f_) for n_,f_ in LABSEL(puberty,cycle,contra)]
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
