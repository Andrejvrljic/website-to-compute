# v56: Begehbare Gebäude – Türen, Privathaus mit Bewohner (+1 Stern), Treppenhaus, Hochhaus mit Aufzug, Tresor-Easteregg
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Haus'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev = pg.evaluate
        print('Türen', await ev("(()=>{const D=NICECITY.homes.doors,c={};for(const d of D)c[d.type]=(c[d.type]||0)+1;return {n:D.length,c,safe:!!NICECITY.homes.safeDoor()}})()"))
        sl = lambda t: pg.wait_for_timeout(t)
        # Privathaus
        await ev("(()=>{const H=NICECITY.homes,d=H.doors.find(d=>d.type==='house');const p=NICECITY.state.player;p.x=d.x+d.nx*0.5;p.z=d.z+d.nz*0.5;})()"); await sl(600)
        print('Kontext draußen:', await ev("(document.querySelector('#actionBtn')||{}).textContent||document.body.innerText.match(/Privathaus betreten|Treppenhaus betreten|Hochhaus betreten|Hotel-Lobby betreten/)?.[0]"))
        await ev("NICECITY.homes.enter(NICECITY.homes.doors.find(d=>d.type==='house'))"); await sl(2500)
        await pg.screenshot(path='/home/claude/shots/home_house.png')
        r = await ev("({room:NICECITY.interior.current()?.def.title, stars:NICECITY.wanted?.level?.() ?? NICECITY.wanted?.debug?.stars?.(), hp:NICECITY.state.player.hp})")
        print('Haus:', r)
        await sl(3000); print('nach 3 s hp:', await ev("NICECITY.state.player.hp"))
        await ev("NICECITY.interior.exit()"); await sl(500)
        # Treppenhaus
        await ev("NICECITY.homes.enter(NICECITY.homes.doors.find(d=>d.type==='flat'))"); await sl(1500)
        await pg.screenshot(path='/home/claude/shots/home_flat.png'); await ev("NICECITY.interior.exit()"); await sl(400)
        # Hochhaus mit Tresor
        await ev("NICECITY.homes.enter(NICECITY.homes.safeDoor())"); await sl(1500)
        await pg.screenshot(path='/home/claude/shots/home_lobby.png')
        await ev("NICECITY.homes.goFloor(1)"); await sl(1200); await pg.screenshot(path='/home/claude/shots/home_floor1.png')
        await ev("NICECITY.homes.goFloor(2)"); await sl(1200); await pg.screenshot(path='/home/claude/shots/home_top.png')
        m0 = await ev("NICECITY.mission.save.money||0")
        await ev("NICECITY.homes.openSafe()"); await sl(300)
        for k in ['1','2','3','4','✔']: await pg.locator('#safeKeys button', has_text=k).first.click()
        await sl(300)
        for k in ['9','8','2','1','✔']: await pg.locator('#safeKeys button', has_text=k).first.click()
        await sl(800); await pg.screenshot(path='/home/claude/shots/home_safe.png')
        print('Geld +', (await ev("NICECITY.mission.save.money||0"))-m0, 'Flag', await ev("NICECITY.mission.save.towerSafe"))
        await ev("NICECITY.interior.exit()"); await sl(500)
        print('Räume nach Verlassen:', await ev("NICECITY.interior.current()===null"), 'ERR', errs[:3])
        await b.close()
asyncio.run(main())
