# v35: Akte Zellbiologie – Rätsel aller Missionen + die vier Lernansichten in beiden Modi durchspielen
import asyncio, re
from playwright.async_api import async_playwright
ORG_P = {'Zellkern':'Chefbüro mit allen Plänen (DNA)','Ribosomen':'Fließband','Raues ER':'Förderband mit Fließbändern','Golgi-Apparat':'Versandabteilung','Transportvesikel':'Lieferwagen','Mitochondrium':'Kraftwerk','Lysosom':'Müllpresse'}
ORG_K = {'Zellkern':'Steuerzentrale','Mitochondrium':'Kraftwerk','Chloroplast':'Solaranlage','Vakuole':'Lager','Zellmembran':'Türsteher','Zellwand':'Mauer ums Gelände'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Zelle'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev = pg.evaluate
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'zelle');for(const m of N.gk.MIS.filter(m=>m.id[0]==='z'&&m.id!=='zell'))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>m.id[0]==='z'))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {zMissions:N.gk.MIS.filter(m=>['zmikro','zorgan','zmembran','zosmose'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.SUBJECTS.find(s=>s.id==='zelle').chapters.length}})()"""))
        async def chip(t):
            await pg.locator('.actOv .labW button').filter(has_text=re.compile('^'+re.escape(t)+'$')).first.click(); await pg.wait_for_timeout(90)
        async def setr(v): await ev(f"(()=>{{const r=document.querySelector('.actOv .labW input[type=range]');r.value={v};r.oninput()}})()")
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
            await ev(f"NICECITY.K.setTrack('{track}','zelle');window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
            await ev(f"NICECITY.gk.lab('{name}',()=>{{window.__done=true}})"); await pg.wait_for_timeout(300)
            try: await script(track)
            except Exception as e: print(name, 'SCRIPT-ERR', str(e)[:150])
            chk = await ev("[...document.querySelectorAll('.actOv .chk')].map(e=>(e.classList.contains('ok')?'+':'-')).join('')")
            qn = await ev("document.querySelectorAll('.actOv .dQ .opt').length")
            await pg.screenshot(path=f'/home/claude/shots/lab_{name}_{track}.png')
            await answer(); await pg.wait_for_timeout(250)
            print(track, name, chk, 'Fragen' if qn else 'KEINE-FRAGEN', 'fertig' if await ev('window.__done') else 'NICHT-FERTIG')
        async def micro(t):
            await chip('40×'); await chip('400-fach')
            for s in ['A: Green-Patty-Burger','B: frischer Spinat','C: Hackfleisch (Vergleich)']:
                await chip(s)
                for v in range(0,101,3): await setr(v)
            await chip('Einige Zellen haben keine Zellwand – lange Fasern mit mehreren Kernen.')
        async def cell(t):
            for o,d in (ORG_P if t=='profi' else ORG_K).items(): await chip(o); await chip(d)
            if t=='profi':
                for s in ['Ribosom','raues ER','Vesikel','Golgi','Sekretvesikel','Membran (Exocytose)']: await chip(s)
            else: await chip('🔄 Pflanzen-/Tierzelle')
        async def membrane(t):
            await chip('nach außen (zum Wasser)'); await chip('nach innen (zum Zellplasma)')
            plan = [('O₂','frei durch die Lipidschicht'),('CO₂','frei durch die Lipidschicht'),('H₂O','Kanalprotein'),('Glukose','Carrier'),('Na⁺','Kanalprotein'),('CellPass-Protein','kommt nicht durch (nur Endocytose)')] if t=='profi' else \
                   [('Sauerstoff','durch die Fettschicht'),('Kohlenstoffdioxid','durch die Fettschicht'),('Traubenzucker','durch eine Tür (Protein)'),('Salz-Ion','durch eine Tür (Protein)'),('CellPass-Eiweiß','kommt nicht durch')]
            for m,r in plan: await chip(m); await chip(r)
        async def osmo(t):
            for c in ['Wasser (0 %)','0,5 % Salz','0,9 % Salz','2 % Salz','5 % Salz']: await chip(c)
            await chip('knapp 1 %')
            if t=='profi':
                await chip('5 % NaCl'); await chip('destilliertes Wasser'); await chip('Rotes Blutkörperchen'); await chip('0,9 % NaCl'); await chip('5 % NaCl'); await chip('destilliertes Wasser'); await pg.wait_for_timeout(2500)
            else: await chip('viel Salz'); await pg.wait_for_timeout(1500); await chip('klares Wasser')
        for t in ['profi','klein']:
            await run(t,'lab_micro',micro); await run(t,'lab_cell',cell); await run(t,'lab_membrane',membrane); await run(t,'lab_osmosis',osmo)
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
