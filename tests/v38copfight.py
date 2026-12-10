# v38: Gegen Polizisten kämpfen – umhauen, flüchten, Packen-statt-Sofortfestnahme, K.o. nach >3 Mal
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Cop'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,Wd=N.wanted,E=N.ent,pl=S.player,sl=t=>new Promise(r=>setTimeout(r,t));
          if(pl.inVeh)E.exitVehicle();pl.x=20;pl.z=-60;pl.rot=0;Wd.wanted=1.2;await sl(300);
          const o=Wd.spawnOfficerAt(20,-58.4);o.x=20;o.z=-58.6;o.rot=Math.PI;await sl(150);const out={start:+Wd.wanted.toFixed(2)};
          // 1) zweimal Faust → Polizist am Boden
          for(let k=0;k<2;k++){pl.punchT=0;E.attack();await sl(350)}
          out.down1=o.down>0;out.hp=o.hp;out.ko1=o.ko;out.dist=+Math.hypot(o.x-pl.x,o.z-pl.z).toFixed(2); out.wantedAfter=+Wd.wanted.toFixed(2); out.extraHas=S.extra.includes(o.tgt);
          // 2) solange er liegt: keine Festnahme, auch direkt daneben
          pl.x=o.x;pl.z=o.z+0.8;await sl(800);out.bustedWhileDown=document.getElementById('busted').classList.contains('on');
          // 3) K.o. nach mehr als 3 Mal: weitere Male umhauen
          for(let round=0;round<4;round++){o.down=0;o.fall=0;o.x=pl.x;o.z=pl.z+1.3;pl.rot=0;await sl(150);for(let k=0;k<2;k++){pl.punchT=0;E.attack();await sl(250)}}
          out.ko=o.ko;out.out=o.out;out.wantedKO=+Wd.wanted.toFixed(2);
          // 4) Packen: neuer Polizist direkt am Spieler → Festnahme erst nach ~1 s
          Wd.wanted=1.5;const o2=Wd.spawnOfficerAt(pl.x+0.6,pl.z);let t=0;while(!document.getElementById('busted').classList.contains('on')&&t<6000){await sl(100);t+=100}
          out.bustAfterMs=t;out.grabWorks=t>=600;return out})()""")
        print(r); print('ERRORS', errs[:3])
        await pg.wait_for_timeout(300); await b.close()
asyncio.run(main())
