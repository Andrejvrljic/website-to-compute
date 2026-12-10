# v33: Fahrer wehren sich (rausziehen + schlagen), Lebenspunkte immer sichtbar, nach >3 Mal umhauen ohnmächtig
import asyncio
from playwright.async_api import async_playwright
JACK = """async()=>{const N=NICECITY,S=N.state,sl=t=>new Promise(r=>setTimeout(r,t));const pl=S.player;if(pl.inVeh)N.ent.exitVehicle();
  const v=S.vehicles.find(v=>v.ai&&v.type!=='police'&&!v.def.water&&Math.abs(v.x)<300);
  pl.x=v.x-Math.cos(v.h)*(v.def.wid/2+1);pl.z=v.z+Math.sin(v.h)*(v.def.wid/2+1);pl.cooldown=0;N.input.action=true;await sl(300);N.input.action=false;
  return v}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Fight'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        print('HP sichtbar:', await pg.evaluate("(()=>{const e=document.getElementById('hp');return getComputedStyle(e).display+' '+e.textContent})()"))
        r = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,sl=t=>new Promise(r=>setTimeout(r,t));N.ent.pedDebug.setFightChance(1);
          const v=await ("""+JACK+""")();const pl=S.player;const q=S.peds.find(q=>q.spare&&q.st!=='off');
          const log=[];let pulledAt=-1;for(let i=0;i<60;i++){log.push(q.st);if(!pl.inVeh&&pulledAt<0)pulledAt=i;if(pl.hp<85)break;await sl(400)}
          return {fighter:q.fighter,states:[...new Set(log)],pulledOutAfter:pulledAt,stillInCar:!!pl.inVeh,hp:Math.round(pl.hp),hpTxt:document.getElementById('hp').textContent,wanted:+N.wanted.wanted.toFixed(1)}})()""")
        print('Wehren:', r)
        await pg.screenshot(path='/home/claude/shots/v33_fight.png')
        r2 = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,sl=t=>new Promise(r=>setTimeout(r,t));const pl=S.player;N.ent.healPlayer();
          const q=S.peds.find(q=>q.spare&&q.st!=='off');const res=[];
          for(let k=0;k<4;k++){q.st='down';q.t=3;q.fall=0;N.ent.pedDebug.knock(q);res.push({ko:q.ko,out:!!q.out});}
          for(let i=0;i<20;i++)await sl(400);
          const near={st:q.st,out:q.out,fighter:q.fighter};
          pl.x+=150;for(let i=0;i<70&&q.out;i++)await sl(400);
          return {res,afterWaitNear:near,afterLeave:{st:q.st,out:q.out}}})()""")
        print('K.o.:', r2)
        # Sternchen-Screenshot
        await pg.evaluate("""(()=>{const N=NICECITY,S=N.state,pl=S.player;const q=S.peds.find(q=>!q.spare&&q.kind==='street'&&Math.abs(q.x)<200);
          for(let k=0;k<4;k++){q.st='down';q.t=3;q.fall=0;q.dirty=true;N.ent.pedDebug.knock(q)};pl.x=q.x+3;pl.z=q.z+3;pl.rot=Math.atan2(q.x-pl.x,q.z-pl.z);N.wanted.wanted=0})()""")
        await pg.wait_for_timeout(3000); await pg.screenshot(path='/home/claude/shots/v33_ko.png')
        # Niederlage in der Stadt → Sanitäter, zurück vor die Garage
        r3 = await pg.evaluate("""(async()=>{const N=NICECITY,pl=N.state.player,sl=t=>new Promise(r=>setTimeout(r,t));pl.x=20;pl.z=-60;N.ent.hurtPlayer(200);await sl(800);
          const txt=document.getElementById('koSub').textContent;for(let i=0;i<30&&N.paused;i++)await sl(400);return {txt,pos:[Math.round(pl.x),Math.round(pl.z)],hp:pl.hp}})()""")
        print('Niederlage:', r3)
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
