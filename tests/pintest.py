import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':820}, has_touch=True)
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=120000)
        await pg.fill('#pname','Pin'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        await pg.evaluate("""(()=>{window.__res=null;NICECITY.MG.pinball({goal:3000},r=>{window.__res=r});
          const o=document.querySelector('.mgOv');window.__st={out:0,maxY:0,minX:999,maxX:0,launch:0,drains:0,samples:0,lane:0};
          const key=(k,t)=>dispatchEvent(new KeyboardEvent(t,{key:k}));
          let last=null;
          window.__iv=setInterval(()=>{const d=o._dbg&&o._dbg();if(!d)return;const bl=d.ball;const S=window.__st;S.samples++;S.score=d.score;S.balls=d.balls;
            if(!bl)return; if(bl.x<0||bl.x>440||bl.y<-5) S.out++; S.minX=Math.min(S.minX,bl.x);S.maxX=Math.max(S.maxX,bl.x);
            if(bl.inLane&&!bl.vy){S.launch++;key(' ','keydown');setTimeout(()=>key(' ','keyup'),400+Math.random()*500);}
            if(bl.out&&bl.x>400&&bl.y>200) S.lane++;
            const near=bl.y>520&&bl.vy>0; key('ArrowLeft',near&&bl.x<225?'keydown':'keyup'); key('ArrowRight',near&&bl.x>=215?'keydown':'keyup');
          },30);})()""")
        await pg.wait_for_timeout(5000)
        await pg.screenshot(path='/home/claude/shots/pin_play.png')
        await pg.wait_for_timeout(55000)
        print(await pg.evaluate("window.__st"), await pg.evaluate("window.__res"))
        await pg.evaluate("clearInterval(window.__iv)")
        # Verlassen-Knopf
        if not await pg.evaluate("window.__res"):
            await pg.click('.mgX'); await pg.wait_for_timeout(300)
        print('after quit', await pg.evaluate("window.__res"), await pg.evaluate("document.querySelectorAll('.mgOv,.mgFlip').length"))
        print(logs[:5]); await b.close()
asyncio.run(main())
