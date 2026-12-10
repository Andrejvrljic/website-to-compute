# v57: Nachbarschaftshilfe – 19 Häuser mit Schild, freundlicher Bewohner (kein Stern), alle 19 Aufgaben in beiden Modi lösbar
import asyncio, sys
from playwright.async_api import async_playwright
ONLY = sys.argv[1] if len(sys.argv) > 1 else None
SUBJ = ['elek','schall','kraftw','optik','zelle','tiere','hormon','immun','stoff','pflanze','sinne','koerper','oeko']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':900}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Hilfe'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev = pg.evaluate
        print(await ev("(()=>{const H=NICECITY.homes.helpDoors();let mn=1e9;for(const a of H)for(const c of H)if(a!==c)mn=Math.min(mn,Math.hypot(a.x-c.x,a.z-c.z));return {n:H.length,minAbstand:Math.round(mn)}})()"))
        # freundliches Haus betreten
        await ev("(()=>{const d=NICECITY.homes.helpDoors()[0];const p=NICECITY.state.player;p.x=d.x+d.nx*7;p.z=d.z+d.nz*7;NICECITY.setCam(Math.atan2(-d.nx,-d.nz),0.2)})()"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/shots/help_door.png')
        await ev("NICECITY.homes.enter(NICECITY.homes.helpDoors()[0])"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/shots/help_inside.png')
        print('im Haus: Sterne', await ev("document.querySelectorAll('#stars .on, .star.on').length"), 'hp', await ev("NICECITY.state.player.hp"))
        await ev("NICECITY.interior.exit()"); await pg.wait_for_timeout(300)
        SOLVE = """(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const q=s=>[...document.querySelectorAll(s)];
          for(const row of q('.actOv .labW .labRow2')){for(const b of row.querySelectorAll('button')){const n0=q('.actOv .chk.ok').length;b.click();await sl(10);if(q('.actOv .chk.ok').length>n0)break;}}
          for(let k=0;k<5;k++){await sl(150);const opts=q('.actOv .dQ .opt').filter(o=>!o.disabled);if(!opts.length)break;for(const o of opts){o.click();await sl(20);if(document.querySelector('.actOv .dQ .ex.good'))break;}document.querySelector('.actOv .dQ .pb.main')?.click();}
          await sl(200);return window.__d})()"""
        labs = await ev("NICECITY.homes.HELP.map(h=>h[0])")
        for t in ['profi','klein']:
            await ev(f"{SUBJ}.forEach(s=>NICECITY.K.setTrack('{t}',s))".replace("'",'"').replace('"profi"',"'profi'").replace('"klein"',"'klein'"))
            res = []
            for L in labs:
                if ONLY and L != ONLY: continue
                await ev(f"window.__d=false;document.querySelectorAll('.actOv').forEach(o=>o.remove());NICECITY.gk.lab('{L}',()=>{{window.__d=true}})"); await pg.wait_for_timeout(200)
                await ev(SOLVE)
                if L in ('help_sicherung','help_pflanze','help_kompost'): await pg.screenshot(path=f'/home/claude/shots/{L}_{t}.png')
                await pg.wait_for_timeout(200)
                res.append(L.replace('help_','') + ('✔' if await ev("window.__d") else '✘'))
            print(t, ' '.join(res))
        print('ERR', errs[:3]); await b.close()
asyncio.run(main())
