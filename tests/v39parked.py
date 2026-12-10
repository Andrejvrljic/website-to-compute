# v39: geparkte Autos aufbrechen (Minispiel, Alarm, Abbrechen) + Steuerung in Häusern passt zu den Himmelsrichtungen
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Park'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev = pg.evaluate
        print('geparkte Autos:', await ev("NICECITY.carbreak.list().length"))
        # an ein geparktes Auto stellen
        await ev("""(()=>{const N=NICECITY,pl=N.state.player,c=N.carbreak.list().find(c=>Math.abs(c.x)<300&&Math.abs(c.z)<300);window.__c=c;pl.x=c.x+(Math.abs(Math.sin(c.ry))>0.5?0:2.4);pl.z=c.z+(Math.abs(Math.sin(c.ry))>0.5?2.4:0);N.wanted.wanted=0})()""")
        await pg.wait_for_timeout(800)
        print('Knopf:', await ev("document.getElementById('bActionL').textContent"))
        # 1) Abbrechen
        await ev("NICECITY.input.action=true"); await pg.wait_for_timeout(600)
        print('Overlay offen:', await ev("!!document.getElementById('carbreak')"))
        await pg.click('#carbreak .cbQuit'); await pg.wait_for_timeout(300)
        print('nach Abbrechen: Overlay', await ev("!!document.getElementById('carbreak')"), 'pausiert', await ev("NICECITY.paused"))
        # 2) Fehlversuche -> Alarm
        await ev("NICECITY.input.action=true"); await pg.wait_for_timeout(600)
        await ev("""new Promise(res=>{let n=0;const f=()=>{const a=NICECITY.carbreak.active;if(!a||n>=3)return res();const g=a.get();if(Math.abs(g.pos-g.zoneC)>g.zone/2+0.08){document.querySelector('#carbreak .cbGo').click();n++}requestAnimationFrame(f)};f()})""")
        await pg.wait_for_timeout(1500)
        print('Alarm: Overlay', await ev("!!document.getElementById('carbreak')"), 'Fahndung', await ev("+NICECITY.wanted.wanted.toFixed(2)"))
        # 3) Erfolg
        await ev("NICECITY.wanted.wanted=0;NICECITY.input.action=true"); await pg.wait_for_timeout(600)
        pins = await ev("NICECITY.carbreak.active.get().pins")
        await ev("""new Promise(res=>{let n=0;const f=()=>{const a=NICECITY.carbreak.active;if(!a)return res();const g=a.get();if(Math.abs(g.pos-g.zoneC)<g.zone/2-0.02){document.querySelector('#carbreak .cbGo').click();n++}if(n<g.pins+2)requestAnimationFrame(f);else res()};f()})""")
        await pg.wait_for_timeout(1200)
        r = await ev("(()=>{const N=NICECITY,pl=N.state.player,c=window.__c;return {imAuto:!!pl.inVeh,typ:pl.inVeh&&pl.inVeh.type,genommen:N.carbreak.list().filter(c=>c.taken).length,kollisionWeg:N.carbreak.list().filter(c=>c.taken&&c.box.dead).length,fahndung:+N.wanted.wanted.toFixed(2)}})()")
        print('Erfolg:', r)
        await pg.screenshot(path='/home/claude/shots/parked_after.png')
        # Minispiel-Bild
        await ev("""(()=>{const N=NICECITY,pl=N.state.player;if(pl.inVeh)N.ent.exitVehicle();const c=N.carbreak.list().find(c=>!c.taken&&Math.abs(c.x)<300);pl.x=c.x;pl.z=c.z+3;N.carbreak.start(c)})()""")
        await pg.wait_for_timeout(700); await pg.screenshot(path='/home/claude/shots/lockpick.png'); await pg.click('#carbreak .cbQuit')
        # 4) Innenraum: oben = Norden (−z), rechts = Osten (+x)
        r2 = await ev("""(async()=>{const N=NICECITY,pl=N.state.player,sl=t=>new Promise(r=>setTimeout(r,t));if(pl.inVeh)N.ent.exitVehicle();
          N.interior.enter('jenny',{x:pl.x,z:pl.z,rot:0});await sl(600);
          const res={};for(const [k,mx,my] of [['hoch',0,1],['rechts',1,0],['runter',0,-1],['links',-1,0]]){const x0=pl.x,z0=pl.z;N.input.mx=mx;N.input.my=my;await sl(500);N.input.mx=0;N.input.my=0;await sl(150);res[k]=[+(pl.x-x0).toFixed(2),+(pl.z-z0).toFixed(2)]}
          res.inHouse=!!N.interior.current();return res})()""")
        print('Haus (dx, dz):', r2)
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
