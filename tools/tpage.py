import asyncio,sys
from playwright.async_api import async_playwright
name=sys.argv[1];ros=sys.argv[2].split(',');steps=[s.split('::') for s in sys.argv[3:]]
PRE="const q=s=>document.querySelector(s).click();const sv=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input'));};const ck=i=>document.getElementById(i).click();"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    pg=await b.new_page(viewport={'width':390,'height':800});await pg.goto(f'file:///home/claude/pe/{name}.html');await pg.wait_for_timeout(800);print('sw',await pg.evaluate('document.documentElement.scrollWidth'))
    pg=await b.new_page(viewport={'width':1300,'height':900});pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:print('CON',m.text) if m.type=='error' else None)
    await pg.goto(f'file:///home/claude/pe/{name}.html');await pg.wait_for_timeout(1000)
    print('bbox',await pg.evaluate("(()=>{const b=document.getElementById('dyn').getBBox();return [b.x,b.y,b.x+b.width,b.y+b.height].map(Math.round)})()"))
    for st in steps:
      lab,js=st[0],st[1];w=int(st[2]) if len(st)>2 and st[2] else 2500;shot=st[3] if len(st)>3 else None
      if js=='NEW':
        pg=await b.new_page(viewport={'width':1300,'height':900});pg.on('pageerror',lambda e:print('ERR',e));await pg.goto(f'file:///home/claude/pe/{name}.html');await pg.wait_for_timeout(800);continue
      await pg.evaluate("(()=>{"+PRE+js+"})()");await pg.wait_for_timeout(w)
      r=await pg.evaluate("["+",".join(f"'{i}'" for i in ros)+"].map(i=>document.getElementById(i).textContent).join(' / ')")
      print(lab,'|',r,'|',await pg.eval_on_selector('#status','e=>e.textContent'))
      if shot:
        await pg.locator('#rig').screenshot(path=f'/home/claude/{shot}.png')
        await pg.locator('#chart').screenshot(path=f'/home/claude/{shot}c.png')
    await b.close()
asyncio.run(main())
