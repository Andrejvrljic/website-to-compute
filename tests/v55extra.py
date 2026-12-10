# v55: Ergänzungskapitel in sechs Akten – Rätsel + sechs Lernansichten in beiden Modi durchspielen
import asyncio, re
from playwright.async_api import async_playwright
import sys
ONLY=sys.argv[1] if len(sys.argv)>1 else None
def LABSEL(a,b,c_,d,e,f):
    L=[('lab_resist',a),('lab_drift',b),('lab_allen',c_),('lab_lightspec',d),('lab_particles',e),('lab_energymix',f)]
    return [x for x in L if not ONLY or x[0]==ONLY]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Zelle'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev = pg.evaluate
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){['immun','evo','oeko','stoff','schall','strom'].forEach(x=>N.K.setTrack(t,x));for(const m of N.gk.MIS.filter(m=>['iresist','evsynth','owald','scalvin','ateilchen','emagnet'].includes(m.id)))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>['iresist','evsynth','owald','scalvin','ateilchen','emagnet'].includes(m.id)))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {xMissions:N.gk.MIS.filter(m=>['iresist','evsynth','owald','scalvin','ateilchen','emagnet'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.CHAPTERS.filter(c=>['iresist','evsynth','owald','scalvin','ateilchen','emagnet'].includes(c.id)).map(c=>c.subj+c.n).join(' ')}})()"""))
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
            await ev(f"['immun','evo','oeko','stoff','schall','strom'].forEach(x=>NICECITY.K.setTrack('{track}',x));window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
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
        async def resist(t):
            await chip('💊 Behandlung 7 Tage durchziehen'); await chip('⛔ Nach 2 Tagen abbrechen')
            await chip('horizontaler Gentransfer' if t=='profi' else 'Nein – Grippe ist ein Virus')
        async def drift(t):
            await chip('10 Tiere'); await chip('▶ 40 Generationen simulieren')
            await chip('1000 Tiere'); await chip('▶ 40 Generationen simulieren')
            await chipn('an',0); await chip('▶ 40 Generationen simulieren')
            await chip('0,4' if t=='profi' else 'Nein')
        async def allen(t):
            await chip('groß (4)'); await chip('🐾 Aussetzen')
            await chip('klein (1)'); await chip('lang'); await chip('☀ Wüste'); await chip('🐾 Aussetzen')
            await chip('3 : 1' if t=='profi' else 'der Arktis (wie der Polarfuchs)')
        async def lightspec(t):
            for x in ['rot','grün','blau','weiß']: await chip(x)
            await chip('Grün')
            await chip('im roten und blauen Licht' if t=='profi' else 'Wasser und Kohlenstoffdioxid')
        async def particles(t):
            for x in ['−20 °C','20 °C','120 °C']: await chip(x)
            await chip('Sublimation' if t=='profi' else '… bewegen sich die Teilchen schneller')
        async def energymix(t):
            await chip('😶 Flaute'); await chip('🌬 windig'); await chipn('2',0); await chipn('2',1); await chipn('an',0)
            await chip('Erzeugung = Verbrauch' if t=='profi' else '… nichts')
        for t in ['profi','klein']:
            [await run(t,n_,f_) for n_,f_ in LABSEL(resist,drift,allen,lightspec,particles,energymix)]
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
