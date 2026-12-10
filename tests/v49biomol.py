# v49: Akte Biomoleküle – Rätsel aller Missionen + die vier Lernansichten in beiden Modi durchspielen
import asyncio, re
from playwright.async_api import async_playwright
import sys
ONLY=sys.argv[1] if len(sys.argv)>1 else None
def LABSEL(a,b,c_,d):
    L=[('lab_sugar',a),('lab_fat',b),('lab_biuret',c_),('lab_yeast',d)]
    return [x for x in L if not ONLY or x[0]==ONLY]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Zelle'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev = pg.evaluate
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'biomol');for(const m of N.gk.MIS.filter(m=>['bmkh','bmfett','bmprot','bmglyk'].includes(m.id)))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>['bmkh','bmfett','bmprot','bmglyk'].includes(m.id)))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {bmMissions:N.gk.MIS.filter(m=>['bmkh','bmfett','bmprot','bmglyk'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.SUBJECTS.find(s=>s.id==='biomol').chapters.length}})()"""))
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
            await ev(f"NICECITY.K.setTrack('{track}','biomol');window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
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
        async def sugar(t):
            for ti in ['Iod','Fehling','Glucose-Streifen']:
                await chip(ti)
                for si in ['Echter Honig','Discount-Honig','Zuckerlösung']: await chip(si); await chip('🧪 Test durchführen')
            await chip('Discount-Honig ist mit Stärkesirup gestreckt')
            if t=='profi': await chip('Saccharose ist nicht reduzierend')
        async def fat(t):
            g='gesättigt (gerade)' if t=='klein' else 'gesättigt (Palmitinsäure)'; u='ungesättigt (Knick)' if t=='klein' else 'ungesättigt (Ölsäure)'
            for x in [g,g,g,u,u,u]: await chip(x)
            for o in ['Echtes Olivenöl','Sonnenblumenöl','Olio d’Oro']: await chipn(o,0)
            await chipn('Olio d’Oro',1)
            if t=='profi': await chip('Nein – ein Hinweis, die Fettsäure-Analyse muss folgen')
        async def biuret(t):
            for p_ in ['Molkenprotein (Referenz)','MegaMuscle 90','Aminosäure-Mix','Wasser']: await chip(p_)
            if t=='profi': await chip('⚗ Stickstoff-Messung (alle Proben)'); await chip('🍶 Essig zugeben')
            await chip('… enthält viel weniger echtes Eiweiß als angegeben'); await chip('🔥 erhitzen')
        async def yeast(t):
            await chip('35 °C'); await chip('▶ Versuch starten (1 Stunde)'); await pg.wait_for_timeout(5000)
            await chip('80 °C'); await chip('▶ Versuch starten (1 Stunde)')
            await chip('Zucker gegen Süßstoff')
            if t=='profi': await chip('NAD⁺')
        for t in ['profi','klein']:
            [await run(t,n_,f_) for n_,f_ in LABSEL(sugar,fat,biuret,yeast)]
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
