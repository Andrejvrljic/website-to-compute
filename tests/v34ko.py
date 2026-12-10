# v34: K.o. schlagen -> sofort mindestens 2 Fahndungssterne (erwartet: [0, 0, 0, 2.05, 3.4])
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','KO'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,W=N.wanted,sl=t=>new Promise(r=>setTimeout(r,t));const q=S.peds.find(q=>!q.spare&&q.kind==='street');const o=[];
          W.wanted=0;for(let k=0;k<4;k++){N.ent.pedDebug.knock(q);o.push(+W.wanted.toFixed(2))}
          W.wanted=3.4;const q2=S.peds.find(x=>x!==q&&!x.spare);for(let k=0;k<4;k++)N.ent.pedDebug.knock(q2);o.push(+W.wanted.toFixed(2));return o})()""")
        print(r, errs[:2]); await b.close()
asyncio.run(main())
