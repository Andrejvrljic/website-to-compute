# v56: Tiere (Ibis, Pelikan, Leguan, Schildkröte, Panther) + Türen von außen
import asyncio, math
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Tier'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev = pg.evaluate
        print('Arten', await ev("Object.fromEntries(Object.entries(NICECITY.fauna.SPECIES).map(([k,v])=>[k,v.list.length]))"))
        for kind, dist, yawoff in [('ibis',5.5,0),('pelican',6,0),('iguana',4,0),('turtle',9,0),('panther',22,0)]:
            await ev(f"""(()=>{{const S=NICECITY.fauna.SPECIES['{kind}'];const a=S.list.find(a=>!a.fly)||S.list[0];const p=NICECITY.state.player;p.x=a.x-{dist};p.z=a.z;NICECITY.setCam(Math.PI/2,0.3);}})()""")
            await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'/home/claude/shots/fauna_{kind}.png')
        print('gesehen', await ev("NICECITY.mission.save.fauna"))
        # Tür von außen (Haus + Hochhaus)
        for t in ['house','tower']:
            await ev(f"""(()=>{{const d=NICECITY.homes.doors.find(d=>d.type==='{t}');const p=NICECITY.state.player;p.x=d.x+d.nx*6;p.z=d.z+d.nz*6;NICECITY.setCam(Math.atan2(-d.nx,-d.nz),0.25);}})()""")
            await pg.wait_for_timeout(1500); await pg.screenshot(path=f'/home/claude/shots/door_{t}.png')
        print('ERR', errs[:3]); await b.close()
asyncio.run(main())
