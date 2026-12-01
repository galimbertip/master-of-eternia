# GPverse — Masters of Eternia TCG — test end-to-end: gioca una partita intera nel browser (headless)
# Uso: python3 scripts/e2e_play.py http://localhost:8123/index.html [cartella_screenshot] [eroi|malvagi]
import asyncio
import os
import sys

from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'e2e_shots'
SIDE = sys.argv[3] if len(sys.argv) > 3 else 'eroi'


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/01_splash.png')
        await pg.click('.splash')
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/02_menu.png')
        await pg.click(f'[data-nav=side][data-id={SIDE}]')
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/03_mulligan.png')
        shot = 4
        ended = False
        for step in range(600):
            await pg.wait_for_timeout(120)
            if await pg.query_selector('.endbox'):
                await pg.screenshot(path=f'{OUT}/99_end.png')
                print('FINE PARTITA allo step', step)
                ended = True
                break
            if await pg.query_selector('#modal:not(.hidden)'):
                if await pg.query_selector('[data-act=modal-choice]'):
                    await pg.click('[data-act=modal-choice] >> nth=0')
                    continue
                if await pg.query_selector('[data-act=modal-pickok]'):
                    ok = await pg.query_selector('[data-act=modal-pickok]')
                    while await ok.get_attribute('disabled') is not None:
                        nxt = await pg.query_selector('.mbox [data-act=modal-pick]:not(.picked)')
                        await nxt.click()
                        ok = await pg.query_selector('[data-act=modal-pickok]')
                    await ok.click()
                    continue
                if await pg.query_selector('[data-act=modal-do]'):
                    if shot < 10:
                        await pg.screenshot(path=f'{OUT}/{shot:02d}_dettaglio.png')
                        shot += 1
                    await pg.click('[data-act=modal-do] >> nth=0')
                    continue
                await pg.click('[data-act=modal-close]')
                continue
            t = await pg.query_selector('.unit.targetable')
            if t:
                await t.click(force=True)
                continue
            prompt = (await pg.inner_text('.prompt')) if await pg.query_selector('.prompt') else ''
            pl = await pg.query_selector('.hcard.playable')
            if pl:
                await pl.click()
                continue
            sel = await pg.query_selector('.unit.selectable:not(.selected)')
            if 'attaccano' in prompt and sel:
                await sel.click()
                if shot < 16:
                    await pg.screenshot(path=f'{OUT}/{shot:02d}_attacco.png')
                    shot += 1
                continue
            btn = await pg.query_selector('[data-act=btn][data-id=pass], [data-act=btn][data-id=confirm]')
            if btn:
                if shot < 22 and step % 20 == 0:
                    await pg.screenshot(path=f'{OUT}/{shot:02d}_tavolo.png')
                    shot += 1
                await btn.click()
                continue
        print('errori console:', errs[:10])
        print('partita conclusa:', ended)
        await b.close()
        if errs or not ended:
            sys.exit(1)


asyncio.run(main())
