# v31: Fahndung – Abklingen je Stern, ab 4★ nur Mastermind, Polizeitempo je Stern
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Polizei'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""(async()=>{const N=NICECITY,Wd=N.wanted,sl=t=>new Promise(r=>setTimeout(r,t)),out={};
          for(const st of [1,2,3,4,5]){Wd.wanted=st+0.1;await sl(250);
            const foot=Wd.footSpeed();Wd.evadeT=Wd.HIDE[st]===Infinity?500:Wd.HIDE[st]-0.3;for(let i=0;i<40&&N.wanted.wanted>=1&&Wd.HIDE[st]!==Infinity;i++)await sl(250);await sl(1200);
            out[st]={foot:+foot.toFixed(2),vsRun:+(foot/8.5).toFixed(2),hide:Wd.HIDE[st]===Infinity?'nie':Wd.HIDE[st],starsAfter:N.wanted.wanted<1?0:Math.floor(N.wanted.wanted),info:document.getElementById('hideInfo').textContent};
            N.wanted.wanted=0;await sl(300)}
          // Countdown-Anzeige bei 2 Sternen
          Wd.wanted=2.2;Wd.evadeT=10;await sl(400);out.countdown=document.getElementById('hideInfo').textContent;
          // Mastermind löscht auch 5 Sterne
          Wd.wanted=5.5;await sl(300);N.mission.clearWanted?N.mission.clearWanted():null;
          return out})()""")
        for k,v in r.items(): print(k, v)
        await pg.evaluate("NICECITY.wanted.wanted=3.2"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='/home/claude/shots/police_hud.png')
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
