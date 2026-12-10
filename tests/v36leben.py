# v36: Akte Stationen des Lebens – Rätsel aller Missionen + die vier Lernansichten in beiden Modi durchspielen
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
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'leben');for(const m of N.gk.MIS.filter(m=>['lniere','lhandel','ltod','lspende'].includes(m.id)))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>['lniere','lhandel','ltod','lspende'].includes(m.id)))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {lMissions:N.gk.MIS.filter(m=>['lniere','lhandel','ltod','lspende'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.SUBJECTS.find(s=>s.id==='leben').chapters.length}})()"""))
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
            await ev(f"NICECITY.K.setTrack('{track}','leben');window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
            await ev(f"NICECITY.gk.lab('{name}',()=>{{window.__done=true}})"); await pg.wait_for_timeout(300)
            try: await script(track)
            except Exception as e: print(name, 'SCRIPT-ERR', str(e)[:150])
            chk = await ev("[...document.querySelectorAll('.actOv .chk')].map(e=>(e.classList.contains('ok')?'+':'-')).join('')")
            qn = await ev("document.querySelectorAll('.actOv .dQ .opt').length")
            await pg.screenshot(path=f'/home/claude/shots/lab_{name}_{track}.png')
            await answer(); await pg.wait_for_timeout(250)
            print(track, name, chk, 'Fragen' if qn else 'KEINE-FRAGEN', 'fertig' if await ev('window.__done') else 'NICHT-FERTIG')
        async def kidney(t):
            K = 0 if t=='profi' else 1
            ways = (['nicht filtriert – bleibt im Blut','filtriert, fast vollständig rückresorbiert','filtriert, zu einem großen Teil ausgeschieden'] if t=='profi' else ['bleibt im Blut (zu groß für den Filter)','wird gefiltert und fast ganz zurückgeholt','wird gefiltert und mit dem Urin ausgeschieden'])
            for s_,wi in [('Blutzellen',0),('Eiweiße',0),('Wasser',1),('Glukose',1),('Salze',1),('Harnstoff',2)]: await chip(s_); await chip(ways[wi])
            await setr(100); await setr(0)
        async def match(t):
            for d,v in [('Schwarzmarkt-Niere',0),('Spenderin K.',0),('Spender M.',1),('Spenderin S.',1),('Spender R.',0)]: await chip(d); await chip('✔ passt' if v else '✘ passt nicht')
            if t=='profi': await chip('Spenderin S. (A, HLA 5/6)')
            await pg.wait_for_timeout(600); await setr(95); await pg.wait_for_timeout(600); await setr(55); await pg.wait_for_timeout(600)
        async def brain(t):
            tests = ['Patientenakte: Voraussetzungen prüfen','Schmerzreiz setzen','Pupillen beleuchten','Hornhaut berühren','Absaugen in der Luftröhre','Apnoe-Test','EEG ableiten (Irreversibilität)','Herzschlag ansehen'] if t=='profi' else ['Laut ansprechen und Schmerzreiz','Pupillen mit Licht prüfen','Beatmung kurz pausieren (Atemtest)','Herzschlag ansehen']
            for x in tests: await chip(x)
            await chip('👩‍⚕️ Zweite Ärztin prüft unabhängig')
        async def donation(t):
            for b in ['Ja, alle Organe','Ja, mit Ausnahme von …','Ja, nur folgende …','Nein','Eine Person meines Vertrauens entscheidet']: await chip(b); await pg.wait_for_timeout(900)
            await chip('widersprechen'); await chip('📊 Zahlen 2025 ansehen')
        for t in ['profi','klein']:
            await run(t,'lab_kidney',kidney); await run(t,'lab_match',match); await run(t,'lab_braindeath',brain); await run(t,'lab_donation',donation)
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
