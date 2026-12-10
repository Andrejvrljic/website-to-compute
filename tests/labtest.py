import asyncio, sys
from playwright.async_api import async_playwright
ONLY = sys.argv[1].split(',') if len(sys.argv)>1 else None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':820})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=120000)
        await pg.fill('#pname','Lab'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev=pg.evaluate
        async def chip(txt, exact=False):
            loc = pg.locator('.actOv .labW button', has_text=txt).first
            await loc.click(); await pg.wait_for_timeout(120)
        async def good(): return await ev("(()=>{const e=document.querySelector('.actOv .labW .ex');return !!e&&e.classList.contains('good')})()")
        async def note(): return await ev("(()=>{const e=document.querySelector('.actOv .labW .ex');return e?e.textContent:''})()")
        async def cvclick(x,y,w,h,idx=0):
            c = pg.locator('.actOv .labC').nth(idx); bb = await c.bounding_box(); await pg.mouse.click(bb['x']+x/w*bb['width'], bb['y']+y/h*bb['height']); await pg.wait_for_timeout(120)
        async def answer():
            for _ in range(6):
                if not await ev("!!document.querySelector('.actOv .dQ .opt:not([disabled])')"): break
                n = await pg.locator('.actOv .dQ .opt').count()
                for i in range(n):
                    o = pg.locator('.actOv .dQ .opt').nth(i)
                    if await o.is_disabled(): continue
                    await o.click(); await pg.wait_for_timeout(100)
                    if await ev("!!document.querySelector('.actOv .dQ .ex.good')"): break
                await pg.locator('.actOv .dQ .pb.main').click(); await pg.wait_for_timeout(200)
        async def setr(i, v): await ev(f"(()=>{{const r=document.querySelectorAll('.actOv .labW input[type=range]')[{i}];r.value={v};r.oninput&&r.oninput()}})()"); await pg.wait_for_timeout(100)
        async def run(name, script):
            if ONLY and name not in ONLY: return
            await ev("window.__done=false;document.querySelectorAll('.actOv').forEach(o=>o.remove())")
            await ev(f"NICECITY.gk.lab('{name}',()=>{{window.__done=true}})"); await pg.wait_for_timeout(400)
            try: await script()
            except Exception as e: print(name,'SCRIPT-ERR',str(e)[:120])
            qn = await ev("document.querySelectorAll('.actOv .dQ .opt').length")
            await pg.screenshot(path=f'/home/claude/shots/lab_{name}.png')
            await answer(); await pg.wait_for_timeout(300)
            print(name, 'questions-shown' if qn else 'NO-QUESTIONS', 'done' if await ev("window.__done") else 'NOT-DONE', '|', (await note())[:90])
        async def dna():
            for k in range(10):
                for bse in 'ATGC':
                    before = await note(); await chip(bse)
                    if (await note()).startswith('✔'): break
        async def rep():
            for r in range(4):
                for t in ['Helikase','Primase','DNA-Polymerase','Ligase']: await chip(t)
            await pg.wait_for_timeout(1600)
        async def mito():
            for i in range(12):
                for k,ph in enumerate(['Interphase','Prophase','Metaphase','Anaphase','Telophase']):
                    await cvclick((i%4)*120+60,(i//4)*120+60,480,360); await chip(ph)
                    if (await note()).startswith('✔'): break
        async def rnai():
            for i in range(3):
                await pg.locator('.actOv .labW .chip').nth(i).click(); await pg.wait_for_timeout(150)
                if await good(): break
            await pg.wait_for_timeout(2200)
        async def klon():
            for t in ['BamHI','EcoRI','Ligase','ausplattieren']: await chip(t)
            await pg.wait_for_timeout(1000)
        async def syn():
            for p2 in ['ohne Gift','Botox','Curare','E605']:
                await chip(p2); await chip('Nervenimpuls'); await pg.wait_for_timeout(3200)
            await pg.wait_for_timeout(2800)
        async def dop():
            await chip('Natürliche'); 
            for k in range(3): await chip('Kokain')
        async def brain():
            R=[(150,110),(270,70),(370,120),(250,160),(350,205),(270,225)]
            for k in range(6):
                for (x,y) in R:
                    before = await note(); await cvclick(x,y,480,280)
                    nt = await note()
                    if nt.startswith('✔') and nt != before: break
        async def growth():
            for k in range(3): await chip('20 Minuten')
            await chip('Antibiotikum')
            for k in range(3): await chip('20 Minuten')
        async def immune():
            await chip('Infektion'); 
            for k in range(5): await chip('+5 Tage')
            await chip('Infektion')
            for k in range(3): await chip('+5 Tage')
        async def herd():
            for v in [20,90]:
                await setr(0,v); await pg.locator('.actOv .labW .pb.main').click()
                await pg.wait_for_function("!document.querySelector('.actOv .labW .ex')||document.querySelector('.actOv .labW .ex').textContent.includes('Ergebnis bei %d')" % v, timeout=90000)
        async def allergy():
            await chip('Kontakt'); await chip('Kontakt'); await chip('Antihistaminikum')
        async def strp():
            n = await pg.locator('.actOv .labW .chip').count()
            for i in range(n):
                await pg.locator('.actOv .labW .chip').nth(i).click(); await chip('Treffer')
                if await good(): break
        async def crispr():
            for pp in [3,10,19,38]:
                await cvclick(10+(pp+1)*12.6+6,47,560,150)
                if await good(): break
        async def db():
            for a,bb in [(7,8),(3,16),(5,10),(6,12),(8,6)]: await setr(0,a); await setr(1,bb)
        async def stress():
            await chip('Kurzer'); await pg.wait_for_timeout(500); await chip('Dauerstress'); await pg.wait_for_timeout(1800)
        async def diab():
            for t in ['Gesund testen','Typ 1 testen','Typ 2 testen','Insulin']: await chip(t)
        async def nucl():
            for k in range(5): await chip('+ Proton')
            for k in range(8): await chip('+ Neutron')
            await chip('Zerfall')
        async def half():
            for k in range(11): await chip('Alle würfeln')
        async def chain():
            async def sel(row, idx): await pg.locator('.actOv .labW .shRow').nth(row).locator('.chip').nth(idx).click()
            for e,m,r in [(0,0,0),(1,1,1),(2,1,0)]:
                await sel(0,e); await sel(1,m); await sel(2,r); await chip('Neutron einschießen')
        async def induct():
            c = pg.locator('.actOv .labC').first; bb = await c.bounding_box(); X=lambda x: bb['x']+x/560*bb['width']; Y=bb['y']+110/240*bb['height']
            async def sweep(a,bx,steps):
                await pg.mouse.move(X(a),Y); await pg.mouse.down(); await pg.mouse.move(X(bx),Y,steps=steps); await pg.mouse.up(); await pg.wait_for_timeout(200)
            await sweep(60,330,4); await pg.wait_for_timeout(9000); await sweep(330,520,3)
            await chip('100'); await sweep(60,330,4); await sweep(330,60,4); await chip('800'); await sweep(60,330,4); await sweep(330,60,4); await sweep(60,520,2)
            print('  induct', await ev("[...document.querySelectorAll('.actOv .chk')].map(d=>d.textContent[0]).join('')"))
        async def gen():
            await setr(0,40)
            await pg.wait_for_function("document.querySelector('.actOv .labW .ex').textContent.includes('Phase 2')", timeout=120000)
            await setr(0,65)
            await pg.wait_for_function("!document.querySelector('.actOv .labW .ex')||document.querySelector('.actOv .labW .ex').textContent.includes('Geschafft')||document.querySelector('.actOv .dQ .opt')", timeout=120000)
        async def trafo():
            await chip('Einschalten'); await chip('Wechselspannung')
            async def setN(a,b):
                for k in range(8): await chip('N₁ −'); await chip('N₂ −')
                for k in range(a): await chip('N₁ +')
                for k in range(b): await chip('N₂ +')
                await chip('Einschalten')
            await setN(6,3); await setN(3,6); await setN(6,1)
        async def grid():
            for i in [1,2,3]:
                await pg.locator('.actOv .labW .chip').nth(i).click(); await chip('Strom schicken')
            await pg.wait_for_timeout(900)
        async def sankey():
            for pl,ch in [(0,['chemische Energie','Wärme','Bewegungsenergie','elektrische Energie']),(1,['Bewegungsenergie','elektrische Energie']),(3,['Lageenergie','Bewegungsenergie','elektrische Energie'])]:
                await pg.locator('.actOv .labW .labRow2').first.locator('.chip').nth(pl).click()
                for f in ch: await pg.locator('.actOv .labW .labRow2').nth(1).locator('.chip', has_text=f).first.click(); await pg.wait_for_timeout(100)
        for nm,f in [('lab_induct',induct),('lab_gen',gen),('lab_trafo',trafo),('lab_grid',grid),('lab_sankey',sankey),('lab_dna',dna),('lab_rep',rep),('lab_mitosis',mito),('lab_rnai',rnai),('lab_klon',klon),('lab_synapse',syn),('lab_dopamine',dop),('lab_brain',brain),('lab_growth',growth),('lab_immune',immune),('lab_herd',herd),('lab_allergy',allergy),('lab_str',strp),('lab_crispr',crispr),('lab_db',db),('lab_stress',stress),('lab_diabetes',diab),('lab_nuclide',nucl),('lab_halflife',half),('lab_chain',chain)]:
            await run(nm,f)
        print(logs); await b.close()
asyncio.run(main())
