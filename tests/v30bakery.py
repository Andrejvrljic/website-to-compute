# v30: Bäckerei Pepe (betreten, bestellen, Rabatt) + Kleinkrimineller-Modus leichter
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Brot'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        # Außenansicht
        await pg.evaluate("(()=>{const P=NICECITY.state.player;P.x=-13;P.z=-104;P.rot=Math.PI})()"); await pg.evaluate("NICECITY.setCam(3.14,0.25,14)"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/shots/bakery_out.png')
        r = await pg.evaluate("""(async()=>{const N=NICECITY,sl=t=>new Promise(r=>setTimeout(r,t)),P=N.state.player,out={};
          P.x=-16;P.z=-109.6;await sl(300);const ctx=N.venues.VEN&&document.querySelector('#ctxBtn,#act,#context');out.ctx=(document.querySelector('#ctx')||document.body).innerText.includes('Bäckerei Pepe betreten');
          N.stores.enter('v_bakery',{x:-16,z:-110.4,rot:0});await sl(1500);out.inside=(N.interior.current()||{def:{}}).def.id;
          N.mission.save.money=100;N.state.player.hp=40;N.venues.open(N.venues.VEN.find(v=>v.id==='bakery'),'menu');await sl(200);
          const bs=[...document.querySelectorAll('#venueBody .vBtn')];out.items=bs.length;out.first=bs[0].innerText.replace(/\\n/g,' ');bs[0].click();await sl(200);
          out.moneyAfter=N.mission.save.money;out.hpAfter=Math.round(N.state.player.hp);
          N.mission.save.finished=[...(N.mission.save.finished||[]),'k_satmung'];N.venues.open(N.venues.VEN.find(v=>v.id==='bakery'),'menu');await sl(200);
          const bs2=[...document.querySelectorAll('#venueBody .vBtn')];out.discFirst=bs2[4].innerText.replace(/\\n/g,' ');out.discBanner=document.getElementById('venueBody').innerText.includes('halben Preis');
          return out})()""")
        print('BAKERY', r)
        await pg.evaluate("document.getElementById('venueClose').click()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/shots/bakery_in.png')
        # Kleinkrimineller: Wache erst später (Bank-Job, Immun-Akte)
        r2 = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk,sl=t=>new Promise(r=>setTimeout(r,t)),res={};
          for(const t of ['profi','klein']){await sl(800);G.closeDlg();G.unbusy();document.querySelectorAll('.actOv').forEach(o=>o.remove());N.K.setTrack(t,'immun');const M=G.MIS.find(x=>x.id==='iabwehr');G.setS(M,1);G.st(M).ad=[];N.mission.save.active='k_iabwehr';
            if(N.interior.current())N.interior.exit();await sl(800);const P=N.state.player;P.x=M.steps[0].x;P.z=M.steps[0].z+1;await sl(900);
            const run=G.run();if(!run){res[t]='kein run';continue}let at=null;
            for(let i=0;i<7&&G.run();i++){const q=G.run().obj.target();if(!q)break;P.x=q.x;P.z=q.z;await sl(500);
              for(let j=0;j<12;j++){const o=document.querySelector('.actOv');if(!o)break;const bs=[...o.querySelectorAll('button')].filter(b=>!b.classList.contains('xQuit'));const nx=bs.find(b=>/Weiter/.test(b.textContent));if(nx)nx.click();else{const op=bs.find(b=>!b.dataset.t);if(op){op.dataset.t=1;op.click()}}await sl(150)}
              if(at===null&&G.run()&&G.run().obj.guardOn())at=i+1}
            res[t]={guardAfterFind:at,klein:!!(G.run()&&0)};try{G.run()&&G.run().obj.stop()}catch(e){};G.setS(M,0)}
          return res})()""")
        print('KLEIN', r2, errs[:3]); await b.close()
asyncio.run(main())
