# v47: Akte Humangenetik – Rätsel aller Missionen + die vier Lernansichten in beiden Modi durchspielen
import asyncio, re
from playwright.async_api import async_playwright
import sys
ONLY=sys.argv[1] if len(sys.argv)>1 else None
def LABSEL(a,b,c_,d):
    L=[('lab_pedigree',a),('lab_karyo',b),('lab_wunder',c_),('lab_sweat',d)]
    return [x for x in L if not ONLY or x[0]==ONLY]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Zelle'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev = pg.evaluate
        print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'hgen');for(const m of N.gk.MIS.filter(m=>['hgstamm','hgkaryo','hgerb','hgmuko'].includes(m.id)))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push(t+':'+m.id+k);if(!s.act)out.push('noact '+m.id+k)});}
          const miss=[];for(const m of N.gk.MIS.filter(m=>['hgstamm','hgkaryo','hgerb','hgmuko'].includes(m.id)))for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))miss.push(i);
          return {hgMissions:N.gk.MIS.filter(m=>['hgstamm','hgkaryo','hgerb','hgmuko'].includes(m.id)).length,bad:out,missingQ:miss,chapters:N.K.SUBJECTS.find(s=>s.id==='hgen').chapters.length}})()"""))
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
            await ev(f"NICECITY.K.setTrack('{track}','hgen');window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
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
        async def ped(t):
            await chip('dominant' if t=='klein' else 'autosomal-dominant')
            if t=='profi': await chip('Aa')
            await chip('🩸 Blutgruppen einblenden'); await chip('Rico kann nicht Dons Sohn sein')
        async def karyo(t):
            await chip('Probe 1'); await chip('47'); await chip('XX'); await chip('Trisomie 21')
            await chip('Probe 2')
            if t=='profi': await chip('45'); await chip('X'); await chip('Turner-Syndrom')
            else: await chip('46'); await chip('XY'); await chip('unauffällig')
            await chip('GenoMagic-Befund'); await chip('Befund passt nicht zu den Proben – gefälscht')
        async def wunder(t):
            await chipn('rot' if t=='klein' else 'rot (rr)',0); await chipn('weiß' if t=='klein' else 'weiß (ww)',1); await chip('🌱 100 Samen säen')
            await chipn('rosa' if t=='klein' else 'rosa (rw)',0); await chipn('rosa' if t=='klein' else 'rosa (rw)',1); await chip('🌱 100 Samen säen')
            await chip('Nein – rosa ist immer mischerbig')
        async def sweat(t):
            for k in ['Kind A','Kind B','Kind C']: await chipn(k,0)
            await chipn('Kind B',1); await chip('🧴 Kind B mit „Heilsalz“ einsprühen und neu messen'); await chip('25 %')
        for t in ['profi','klein']:
            [await run(t,n_,f_) for n_,f_ in LABSEL(ped,karyo,wunder,sweat)]
        print('ERRORS', logs[:4]); await b.close()
asyncio.run(main())
