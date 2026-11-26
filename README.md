<p align="center"><img src="icons/icon.svg" width="120" alt="GP"></p>

<h1 align="center">Masters of Eternia TCG</h1>
<p align="center"><b>GPverse</b> · v0.3.0 · regole v0.2.0</p>

Duello di carte alla **Magic: The Gathering** a tema **He-Man e i Masters of the Universe**, pensato per lo smartphone. Scegli gli Eroi o i Malvagi e sfidi la CPU: 20 punti vita, Guerrieri che attaccano e bloccano, Magie Rapide, il principe Adam che diventa He-Man e il grido "Per il potere di Grayskull!".

## Giocare

- **Online:** dopo il primo push la build offuscata viene pubblicata su GitHub Pages (`https://galimbertip.github.io/master-of-eternia/`). Una volta sola: *Settings → Pages → Source: GitHub Actions*.
- **Sullo smartphone:** apri il link e scegli *Aggiungi a schermata Home*: il gioco si installa con l'icona GP e funziona anche offline.
- **In locale:** `npm start` e apri `http://localhost:8123/` (sorgenti leggibili) oppure `npm run build` e apri `dist/`.

## Regole

- [Regolamento](docs/regolamento.md)
- [Elenco carte e mazzi iniziali](docs/carte.md), generato da `src/cards.js`

## Struttura

| Percorso | Cosa contiene |
| --- | --- |
| `src/version.js` | Unica fonte di `APP_VERSION` e `GP_BRAND` |
| `src/cards.js` | Carte del set base e mazzi iniziali |
| `src/engine.js` | Regole del duello, senza interfaccia |
| `src/ai.js` | Avversario CPU |
| `src/ui.js` | Interfaccia touch e controller del giocatore |
| `src/main.js` | Schermate, Gloria, service worker |
| `scripts/build.js` | Bundle unico + offuscamento → `dist/` |
| `scripts/simulate.js` | Partite CPU contro CPU per test e bilanciamento |
| `scripts/e2e_play.py` | Partita completa nel browser con Playwright |

## Versioni

Formato **V.major.minor.patch**. Per una nuova versione: aggiorna `src/version.js`, `package.json` e `sw.js` (nome della cache), poi aggiungi la voce in [CHANGELOG.md](CHANGELOG.md). La build si ferma se `package.json` e `src/version.js` non coincidono.

## Marchio GP

Il logo GP compare nella schermata d'avvio, nel menu, nella barra di gioco, sul retro di ogni carta e nell'icona dell'app. Ogni file sorgente ha l'intestazione GPverse; la build pubblicata è offuscata con `javascript-obfuscator` e porta il banner GP con la versione.

---

Progetto personale, non affiliato a Mattel. He-Man, Masters of the Universe e i relativi personaggi sono marchi dei rispettivi proprietari.
