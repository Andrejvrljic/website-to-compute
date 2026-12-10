import asyncio, sys
from playwright.async_api import async_playwright
ONLY = sys.argv[1].split(',') if len(sys.argv)>1 else None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':820})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=120000)
        await pg.fill('#pname','Lab'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev=pg.evaluate
        async def chip(txt, exact=False):
            loc = pg.locator('.actOv .labW button', has_text=txt).first
            await loc.click(); await pg.wait_for_timeout(120)
        async def good(): return await ev("(()=>{const e=document.querySelector('.actOv .labW .ex');return !!e&&e.classList.contains('good')})()")
        async def note(): return await ev("(()=>{const e=document.querySelector('.actOv .labW .ex');return e?e.textContent:''})()")
        async def cvclick(x,y,w,h,idx=0):
            c = pg.locator('.actOv .labC').nth(idx); bb = await c.bounding_box(); await pg.mouse.click(bb['x']+x/w*bb['width'], bb['y']+y/h*bb['height']); await pg.wait_for_timeout(120)
        async def answer():
            for _ in range(6):
                if not await ev("!!document.querySelector('.actOv .dQ .opt:not([disabled])')"): break
                n = await pg.locator('.actOv .dQ .opt').count()
                for i in range(n):
                    o = pg.locator('.actOv .dQ .opt').nth(i)
                    if await o.is_disabled(): continue
                    await o.click(); await pg.wait_for_timeout(100)
                    if await ev("!!document.querySelector('.actOv .dQ .ex.good')"): break
                await pg.locator('.actOv .dQ .pb.main').click(); await pg.wait_for_timeout(200)
        async def setr(i, v): await ev(f"(()=>{{const r=document.querySelectorAll('.actOv .labW input[type=range]')[{i}];r.value={v};r.oninput&&r.oninput()}})()"); await pg.wait_for_timeout(100)
        async def run(name, script):
            if ONLY and name not in ONLY: return
            await ev("window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
            await ev(f"NICECITY.gk.lab('{name}',()=>{{window.__done=true}})"); await pg.wait_for_timeout(400)
            try: await script()
            except Exception as e: print(name,'SCRIPT-ERR',str(e)[:120])
            qn = await ev("document.querySelectorAll('.actOv .dQ .opt').length")
            await pg.screenshot(path=f'/home/claude/shots/lab_{name}.png')
            await answer(); await pg.wait_for_timeout(300)
            print(name, 'questions-shown' if qn else 'NO-QUESTIONS', 'done' if await ev("window.__done") else 'NOT-DONE', '|', (await note())[:90])
        async def shadow():
            await chip('näher zur Laterne'); await chip('weiter weg'); await chip('weiter weg')
            for k in range(6): await chip('näher zur Laterne')
            for k in range(1): await chip('weiter weg')
            await chip('Zweite Laterne')
        async def mirror():
            # Spiegel drehen bis Treffer
            for i in range(36):
                if await ev("[...document.querySelectorAll('.actOv .chk')].filter(e=>e.classList.contains('ok')).length")>=1: break
                await pg.locator('.actOv .labW .labRow2').nth(0).locator('button').nth(1).click(); await pg.wait_for_timeout(60)
            for i in range(36):
                if await ev("!!window.__done || [...document.querySelectorAll('.actOv .chk')].filter(e=>e.classList.contains('ok')).length>=2"): break
                await pg.locator('.actOv .labW .labRow2').nth(0).locator('button').nth(3).click(); await pg.wait_for_timeout(60)
        async def refract():
            await chip('Wasser'); await chip('Winkel +5'); await chip('Glas'); await chip('Winkel +5')
            await chip('Stoff → Luft')
            for k in range(4): await chip('Winkel +5')
            for k in range(4): await chip('Winkel −5')
            await chip('Winkel −5'); await chip('Winkel −5'); await chip('Stein X'); await chip('Stein Y')
        async def lens():
            await setr(0,15); await chip('15 cm'); await setr(0,30); await chip('8 cm'); await chip('Durch die Linse')
        async def locate():
            for r_ in range(3):
                row = pg.locator('.actOv .labW .gridTab .labRow2').nth(r_)
                for k in range(3):
                    await row.locator('button').nth(k).click(); await pg.wait_for_timeout(100)
                    if (await note()).startswith('✔'): break
        async def osc():
            await chip('100 Hz'); await chip('5 kHz'); await chip('17 kHz'); await chip('+'); await chip('0,5 ms')
        async def bimetal():
            await setr(0,-10); await setr(0,15); await setr(0,0)
            for k in range(11): await chip('Kontakt näher')
            await setr(0,4)
        async def insul():
            for cfg in [['Pappe'],['Holz'],['Styropor','schwarz'],['weiß'],['offen']]:
                for t in cfg: await chip(t)
                await chip('Sonne testen')
        async def eye():
            await setr(0,20); await chip('Handy'); await setr(0,80); await setr(1,0); await setr(1,100); await chip('ist verschwunden')
        async def glasses():
            await chip('−2 dpt'); await chip('weitsichtig'); await chip('+2 dpt'); await chip('gesund'); await chip('+4 dpt')
        async def ear():
            for t in ['Gehörgang','Trommelfell','Hammer','Amboss','Steigbügel','Ovales Fenster','Schnecke','Hörnerv']: await chip(t)
            await chip('100 dB'); await chip('115 dB'); await chip('4 Stunden')
        async def touch():
            for i,(a,b_) in enumerate([(2,4),(4,6),(8,11)]):
                await pg.locator('.actOv .labW .labRow2').nth(0).locator('button').nth(i).click(); await pg.wait_for_timeout(100)
                await setr(0,a); await chip('Aufsetzen'); await setr(0,b_); await chip('Aufsetzen')
            await chip('Linke Hand'); await chip('beide Hände')
        for nm,f in [('lab_refract',refract)]:
            await run(nm,f)
        if False:
         for nm,f in [('lab_shadow',shadow),('lab_mirror',mirror),('lab_refract',refract),('lab_lens',lens),('lab_locate',locate),('lab_osc',osc),('lab_bimetal',bimetal),('lab_insul',insul),('lab_eye',eye),('lab_glasses',glasses),('lab_ear',ear),('lab_touch',touch)]:
            await run(nm,f)
        print(logs[:8]); await b.close()
asyncio.run(main())
