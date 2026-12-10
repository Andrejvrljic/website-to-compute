# v40: Waffenkoffer – Waffen bleiben nach Festnahme, K.o. und Neuladen; Auswahl im Koffer; ausgerüstete Waffe wird gespeichert
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        async def start():
            await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
            await pg.fill('#pname','Koffer'); await pg.click('#startBtn'); await pg.wait_for_timeout(2000)
        await pg.goto('file:///home/claude/miami/dist/index.html'); await start()
        await pg.evaluate("(()=>{const s=NICECITY.mission.save;s.weapons.push('bat','taser');NICECITY.arsenal.equip('fist')})()")
        await pg.evaluate("NICECITY.input.weapon=true"); await pg.wait_for_timeout(500); await pg.evaluate("NICECITY.input.weapon=false")
        print('Koffer offen:', await pg.evaluate("!!document.getElementById('arsenal')"), 'Einträge:', await pg.evaluate("document.querySelectorAll('#arsenal .arItem').length"), 'gesperrt:', await pg.evaluate("document.querySelectorAll('#arsenal .arItem.locked').length"))
        await pg.screenshot(path='/home/claude/shots/arsenal.png')
        await pg.locator('#arsenal .arItem', has_text='Elektroschocker').click(); await pg.wait_for_timeout(300)
        print('ausgerüstet:', await pg.evaluate("NICECITY.state.player.weapon"), 'Koffer zu:', await pg.evaluate("!document.getElementById('arsenal')"), 'pausiert:', await pg.evaluate("NICECITY.paused"))
        print(await pg.evaluate("""(async()=>{const N=NICECITY,sl=t=>new Promise(r=>setTimeout(r,t));N.wanted.bust();await sl(1500);const t=document.getElementById('bustedSub').textContent;await sl(3000);
          N.ent.hurtPlayer(500);await sl(4000);return {nachFestnahmeUndKO:[...N.mission.save.weapons],aus:N.state.player.weapon,bustText:t.slice(-70)}})()"""))
        await pg.reload(); await start()
        print('nach Neuladen:', await pg.evaluate("({w:[...NICECITY.mission.save.weapons],aus:NICECITY.state.player.weapon,icon:document.getElementById('bWeaponI').textContent})"))
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
