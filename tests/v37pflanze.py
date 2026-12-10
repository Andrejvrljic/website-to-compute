# v37: Akte Pflanzen & Blüten – Rätsel aller Missionen + die vier Lernansichten in beiden Modi durchspielen
import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Zelle'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev = pg.evaluate
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'pflanze');for(const m of N.gk.MIS.filter(m=>['pbau','pbluete','pbestaeub','psamen'].includes(m.id)))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>['pbau','pbluete','pbestaeub','psamen'].includes(m.id)))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {pMissions:N.gk.MIS.filter(m=>['pbau','pbluete','pbestaeub','psamen'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.SUBJECTS.find(s=>s.id==='pflanze').chapters.length}})()"""))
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
            await ev(f"NICECITY.K.setTrack('{track}','pflanze');window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
            await ev(f"NICECITY.gk.lab('{name}',()=>{{window.__done=true}})"); await pg.wait_for_timeout(300)
            try: await script(track)
            except Exception as e: print(name, 'SCRIPT-ERR', str(e)[:150])
            chk = await ev("[...document.querySelectorAll('.actOv .chk')].map(e=>(e.classList.contains('ok')?'+':'-')).join('')")
            qn = await ev("document.querySelectorAll('.actOv .dQ .opt').length")
            await pg.screenshot(path=f'/home/claude/shots/lab_{name}_{track}.png')
            await answer(); await pg.wait_for_timeout(250)
            print(track, name, chk, 'Fragen' if qn else 'KEINE-FRAGEN', 'fertig' if await ev('window.__done') else 'NICHT-FERTIG')
        async def xylem(t):
            await chip('⏱️ 1 Stunde laufen lassen')
            await chip('💨 Ventilator: aus'); await chip('⏱️ 1 Stunde laufen lassen'); await chip('💨 Ventilator: an')
            bag = '🛍️ Tüte (hohe Luftfeuchte)' if t=='profi' else '🛍️ Tüte über den Blättern'
            await chip(bag+': aus'); await chip('⏱️ 1 Stunde laufen lassen'); await chip(bag+': an')
            await chip('🍃 Blätter: an'); await chip('⏱️ 1 Stunde laufen lassen')
        async def flower(t):
            parts = ['Kelchblätter (K)','Kronblätter (C)','Staubblätter (A)','Fruchtblätter (G)'] if t=='profi' else ['Kelchblätter','Kronblätter','Staubblätter','Stempel']
            for p_ in parts: await chip(p_)
            await chip('🔪 Stiel quer anschneiden')
            if t=='profi': await chip('K5 C5 A∞ G∞')
        async def pollen(t):
            await chip('Löwenzahn'); await chip('Apfel A1'); await chip('Apfel B1'); await chip('Apfel A2')
            await chip('🔬 Pollenschlauch wachsen lassen' if t=='profi' else '🔬 Befruchtung ansehen'); await pg.wait_for_timeout(4500)
            await chip('☠️ AgroMax-Gift sprühen'); await chip('Apfel B2')
        async def germ(t):
            async def go(): await chip('📅 Schale ansetzen – 7 Tage warten')
            await go()
            await chip('trocken'); await go(); await chip('feuchte Watte')
            await chip('Kühlschrank (4 °C)'); await go(); await chip('Zimmer (20 °C)')
            await chip('unter Wasser (kein O₂)' if t=='profi' else 'ganz unter Wasser'); await go(); await chip('normal')
            await chip('dunkler Schrank'); await go(); await chip('hell')
            await chip('Mister Seeds „Super-Saat“'); await go()
        for t in ['profi','klein']:
            await run(t,'lab_xylem',xylem); await run(t,'lab_flower',flower); await run(t,'lab_pollen',pollen); await run(t,'lab_germ',germ)
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
