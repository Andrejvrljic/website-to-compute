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
        async def speed():
            for i in range(3):
                await chip(f'Auto {i+1} durchfahren'); await pg.wait_for_timeout(4500)
                n = await pg.locator('.actOv .labW .labRow2').nth(1).locator('button').count()
                for k in range(n):
                    await pg.locator('.actOv .labW .labRow2').nth(1).locator('button').nth(k).click(); await pg.wait_for_timeout(150)
                    if (await note()).startswith('✔'): break
            await pg.wait_for_timeout(1200)
        async def brake():
            for setup in [[], ['100 km/h'], ['50 km/h','Handy'], ['nass']]:
                for t in setup: await chip(t)
                await chip('Bremstest starten'); await pg.wait_for_timeout(200)
        async def crash():
            for t in ['nicht angelegt','angelegt','Stahlträger']: await chip(t); await chip('Crash!')
        async def flo():
            for t in ['Holz','Eis','Aluminium','Styropor','Blei']: await chip(t)
            for k in range(10): await chip('Kiste laden')
        async def circ():
            for t in ['Kupferdraht','Eisennagel','Alufolie','Bleistiftmine','Holzstab','Glasstab']: await chip(t)
            await chip('Fenster öffnen'); await chip('Alufolie-Brücke anbringen')
        async def ohm():
            for k in range(4): await chip('Messen'); await chip('U +')
            await chip('Glühlampe')
            for k in range(5): await chip('U −')
            await chip('U +')
            for k in range(4): await chip('Messen'); await chip('U +')
        async def ser():
            await cvclick(170,40,560,200); await cvclick(170,40,560,200)
            await chip('Parallelschaltung'); await pg.wait_for_timeout(300); await cvclick(200,110,560,200)
        async def pwr():
            for k in range(3): await chip('Mining-Rechner')
            await chip('Mining-Rechner'); await chip('Alles abziehen'); await chip('Sicherung wieder'); await chip('LED-Lampe')
        async def nut():
            for s_ in ['Brötchen','Patty','Soße','Shake']:
                await chip(s_)
                for t in ['Iod','Biuret','Fettfleck','Glukose-Test']: await chip(t)
        async def lung():
            await setr(0,100); await setr(0,0); await chip('Raucherlunge')
            for k in range(3): await chip('Rauchmaschine')
        async def heart():
            for t in ['Rechter Vorhof','Rechte Kammer','Lungenarterie','Lunge: O','Lungenvene','Linker Vorhof','Linke Kammer','Aorta','Körper: O']: await chip(t)
            for t in ['Gehen','Joggen','Sprint']: await chip(t)
        async def blood():
            G=['A Rh+','0 Rh−','B Rh+','AB Rh+']
            for i in range(4):
                await pg.locator('.actOv .labW .labRow2').nth(0).locator('button').nth(i).click(); await pg.wait_for_timeout(120)
                for f in range(3): await cvclick(170+f*120,82,560,150)
                await pg.locator('.actOv .labW .labRow2').nth(1).locator('button', has_text=G[i]).first.click(); await pg.wait_for_timeout(150)
            await chip('Beutel 1 ('); await chip('Beutel 2 ('); await chip('Freigabe prüfen')
        for nm,f in [('lab_speed',speed)]:
            await run(nm,f)
        if False:
         for nm,f in [('lab_brake',brake),('lab_crash',crash),('lab_float',flo),('lab_circuit',circ),('lab_ohm',ohm),('lab_series',ser),('lab_power',pwr),('lab_nutrient',nut),('lab_lung',lung),('lab_heart',heart),('lab_blood',blood)]:
            await run(nm,f)
        print(logs[:8]); await b.close()
asyncio.run(main())
