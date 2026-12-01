# GPverse — Masters of Eternia TCG — test end-to-end delle schermate di collezione (v0.4.0)
# Uso: python3 scripts/e2e_collection.py http://localhost:8123/index.html [cartella_screenshot]
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'e2e_shots'


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))

        # profilo vecchio v0.3.0: deve migrare senza perdere la Gloria
        await pg.goto(URL)
        await pg.evaluate("localStorage.setItem('moe.profile', JSON.stringify({gloria: 5, wins: 2, losses: 1, name: 'Giocatore'}))")
        await pg.reload()
        await pg.click('.splash')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/c01_menu.png')
        assert '5 Gloria' in await pg.inner_text('.gloria'), 'migrazione Gloria'

        # bustine: ritira la giornaliera e apri
        await pg.click('[data-nav=packs]')
        await pg.click('[data-nav=claim]')
        await pg.screenshot(path=f'{OUT}/c02_bustine.png')
        await pg.click('[data-nav=open]')
        await pg.click('[data-nav=flip][data-id="0"]')
        await pg.click('[data-nav=flip][data-id="4"]')
        await pg.screenshot(path=f'{OUT}/c03_apertura.png')
        await pg.click('[data-nav=flipall]')
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/c04_apertura_tutte.png')
        for _ in range(3):
            if await pg.query_selector('[data-nav=open]'):
                await pg.click('[data-nav=open]')
                await pg.click('[data-nav=flipall]')
        await pg.click('[data-nav=packs]')
        await pg.click('[data-nav=menu]')

        # Scelta della Maga
        await pg.click('[data-nav=maga]')
        await pg.screenshot(path=f'{OUT}/c05_maga.png')
        await pg.click('[data-nav=magapick][data-id="2"]')
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/c06_maga_scelta.png')
        await pg.click('[data-nav=menu]')

        # album + creazione con Polvere
        await pg.evaluate("(()=>{const p=JSON.parse(localStorage.getItem('moe.profile'));p.dust=900;localStorage.setItem('moe.profile',JSON.stringify(p));})()")
        await pg.reload()
        await pg.click('.splash')
        await pg.click('[data-nav=album]')
        await pg.screenshot(path=f'{OUT}/c07_album.png')
        missing = await pg.query_selector('.cardgrid .missing')
        if missing:
            await missing.click()
            await pg.screenshot(path=f'{OUT}/c08_crea.png')
            await pg.click('#smodal [data-nav=craft]')
            await pg.wait_for_timeout(200)
        await pg.click('[data-nav=closemodal]')
        await pg.click('[data-nav=menu]')

        # mazzi: copia l'iniziale Malvagi, cambia una Via, completa e salva
        await pg.click('[data-nav=decks]')
        await pg.screenshot(path=f'{OUT}/c09_mazzi.png')
        await pg.click('[data-nav=editdeck][data-id=starter-malvagi]')
        await pg.fill('#deckname', 'Ombre e Tecnologia')
        await pg.click('[data-nav=via][data-id=B]')   # toglie Bestia
        await pg.click('[data-nav=via][data-id=T]')   # aggiunge Tecnologia
        await pg.screenshot(path=f'{OUT}/c10_editor.png')
        # riempi fino a 30 con le carte disponibili
        for _ in range(60):
            count = await pg.inner_text('.edcount')
            if count.startswith('30'):
                break
            added = False
            for btn in await pg.query_selector_all('[data-nav=add]'):
                before = await pg.inner_text('.edcount')
                await btn.click()
                if await pg.inner_text('.edcount') != before:
                    added = True
                    break
            if not added:
                break
        await pg.click('[data-nav=savedeck]')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/c11_editor_salvato.png')
        prof = json.loads(await pg.evaluate("localStorage.getItem('moe.profile')"))
        print('mazzi personali:', [(d['name'], sum(d['list'].values()), d['vie']) for d in prof['decks']])
        print('mazzo attivo Malvagi:', prof['activeDeck']['malvagi'])

        # parti con il mazzo personale
        await pg.click('[data-nav=decks]')
        await pg.click('[data-nav=menu]')
        await pg.click('[data-nav=side][data-id=malvagi]')
        await pg.screenshot(path=f'{OUT}/c12_scelta_mazzo.png')
        rows = await pg.query_selector_all('[data-nav=play]')
        await rows[-1].click()
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/c13_partita.png')

        print('errori console:', errs)
        await b.close()
        if errs:
            sys.exit(1)


asyncio.run(main())
