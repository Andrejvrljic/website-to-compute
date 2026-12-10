# v43/v44 (Waffen nur über Geld freigeschaltet): Waffenladen komplett – Laden betreten, alle Stände, alle 8 Waffen kaufen (Geld, Missionsgrenze), automatisch ausrüsten,
# jede Waffe einmal benutzen, Koffer, Festnahme/Neuladen. Fängt Fehler im Laden (fehlendes Modell) ab.
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Waffenladen'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev = pg.evaluate
        # 1) Laden betreten
        r = await ev("""(async()=>{const N=NICECITY,sl=t=>new Promise(r=>setTimeout(r,t));const ctx=N.shop.context?N.shop.context:null;
          N.stores.enter('weap',{x:0,z:0,rot:0});await sl(800);return {drin:!!N.interior.current(),raum:N.interior.current().def.id}})()""")
        print('Laden:', r, 'Fehler bisher:', errs[:2])
        # 2) Gesperrt ohne Missionen, zu wenig Geld
        r = await ev("""(async()=>{const N=NICECITY,S=N.shop,s=N.mission.save,sl=t=>new Promise(r=>setTimeout(r,t));s.missions=0;s.money=100;S.weaponAt(null);await sl(300);
          const rows=[...document.querySelectorAll('#shop .srow')].map(r=>({t:r.querySelector('b').textContent,btn:r.querySelector('button').textContent,dis:r.querySelector('button').disabled}));
          document.querySelector('#shop .srow button:not([disabled])')&&document.querySelector('#shop .srow button:not([disabled])').click();await sl(200);
          return {anzahl:rows.length,gesperrt:rows.filter(r=>r.dis).length,gekauftOhneGeld:s.weapons.length,untertitel:document.getElementById('shopSub').textContent}})()""")
        print('Ohne Missionen/Geld:', r)
        # 3) Alles kaufen
        r = await ev("""(async()=>{const N=NICECITY,s=N.mission.save,sl=t=>new Promise(r=>setTimeout(r,t));s.missions=0;s.money=100000;N.shop.weaponAt(null);await sl(300);
          const out=[];for(const w of N.shop.WEAPONS){const row=[...document.querySelectorAll('#shop .srow')].find(r=>r.querySelector('b').textContent===w.name);row.querySelector('button').click();await sl(150);out.push([w.id,N.state.player.weapon])}
          const rows=[...document.querySelectorAll('#shop .srow button')].map(b=>b.textContent);document.querySelector('#shopClose')?document.querySelector('#shopClose').click():0;await sl(200);
          return {gekauft:[...s.weapons],geld:s.money,ausgeruestetNachKauf:out.map(o=>o[0]===o[1]).every(Boolean),knöpfe:rows,eqGespeichert:s.eqWeapon}})()""")
        print('Kaufen:', r)
        # 4) Jede Waffe benutzen (auf der Straße, Fußgänger vor dem Spieler)
        r = await ev("""(async()=>{const N=NICECITY,S=N.state,E=N.ent,pl=S.player,sl=t=>new Promise(r=>setTimeout(r,t));N.interior.exit&&N.interior.exit();await sl(500);
          const res={};for(const w of ['fist',...N.shop.WEAPONS.map(w=>w.id)]){N.arsenal.equip(w);N.wanted.wanted=0;
            const q=S.peds.find(q=>!q.spare&&q.kind==='street'&&q.st!=='down'&&!q.out&&!q.headless&&Math.abs(q.x)<300);pl.x=q.x;pl.z=q.z-2.2;pl.rot=0;q.st='idle';q.t=50;q.x=pl.x;q.z=pl.z+2.2;await sl(120);
            pl.punchT=0;const hit=E.attack();await sl(250);res[w]=[hit,q.st,!!q.out]}return res})()""")
        print('Benutzen:', r)
        # 5) Koffer + Festnahme
        r = await ev("""(async()=>{const N=NICECITY,sl=t=>new Promise(r=>setTimeout(r,t));N.arsenal.equip('pistol');N.wanted.bust();await sl(5000);return {nachFestnahme:N.mission.save.weapons.length,aus:N.state.player.weapon}})()""")
        print('Festnahme:', r)
        await ev("NICECITY.input.weapon=true"); await pg.wait_for_timeout(500); await ev("NICECITY.input.weapon=false")
        print('Koffer:', await ev("({offen:!!document.getElementById('arsenal'),frei:document.querySelectorAll('#arsenal .arItem:not(.locked)').length})"))
        await pg.screenshot(path='/home/claude/shots/v43_koffer.png')
        print('ERRORS', errs[:4]); await b.close()
asyncio.run(main())
