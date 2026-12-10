import asyncio, sys
from playwright.async_api import async_playwright
ROOMS = sys.argv[1].split(',') if len(sys.argv)>1 else ['cl_havana','furn','weap','craft','v_cafe','v_lounge','v_arcade','v_diner','library']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1000,'height':650})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Shop'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        await ev("NICECITY.mission.save.money=99999")
        for rid in ROOMS:
            await ev(f"NICECITY.stores.enter('{rid}',{{x:0,z:0,rot:0}})"); await pg.wait_for_timeout(1800)
            await pg.screenshot(path=f'/home/claude/shots/in_{rid}.png')
            spots = await ev("NICECITY.interior.current().spots.map(s=>[s.x,s.z,s.label])")
            res=[]
            for (x,z,label) in spots:
                await ev(f"(()=>{{const r=NICECITY.interior.current(),p=NICECITY.state.player;p.x=r.def.ox+{x};p.z=r.def.oz+{z}}})()"); await pg.wait_for_timeout(250)
                ctx = await ev("(()=>{const c=NICECITY.interior.context(NICECITY.state.player);return c?c.label:null})()")
                await ev("(()=>{const c=NICECITY.interior.context(NICECITY.state.player);c&&c.run()})()"); await pg.wait_for_timeout(500)
                opened = await ev("['shop','venue','lib'].filter(id=>document.getElementById(id).classList.contains('on')).join(',')||(document.querySelector('.mgOv')?'minigame':'')")
                res.append((label, ctx==label, opened))
                await ev("document.querySelectorAll('.mgOv').forEach(o=>{const x=o.querySelector('.mgX');x?x.click():o.remove()})"); await pg.wait_for_timeout(200)
                await ev("['shopClose','venueClose'].forEach(id=>{const b=document.getElementById(id);if(b&&b.offsetParent)b.click()});const lc=document.querySelector('#lib .pb.main, #libClose');if(document.getElementById('lib').classList.contains('on')&&lc)lc.click()"); await pg.wait_for_timeout(200)
                await ev("['shop','venue','lib'].forEach(id=>document.getElementById(id).classList.remove('on'))")
            print(rid, res)
            await ev("NICECITY.interior.exit()"); await pg.wait_for_timeout(300)
        print(logs[:6]); await b.close()
asyncio.run(main())
