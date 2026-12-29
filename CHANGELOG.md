# Changelog — GPverse · Masters of Eternia TCG

Formato versioni: V.major.minor.patch.

## v0.5.0 — 2026-12-29
- 43 illustrazioni originali al posto delle emoji: le 40 carte e le 3 trasformazioni.
- Nuova cornice delle carte: Via, fazione, tipo e rarità si riconoscono a colpo d'occhio.
- Arena in pietra, carte in campo più grandi, nuova bustina, raggi per le leggendarie.

## v0.4.1 — 2026-12-21
- Quando l'app si aggiorna non cancella più le copie offline delle altre app GPverse (stanno tutte su galimbertip.github.io e condividono le cache)

## v0.4.0 — 2026-12-01

Collezione e costruttore di mazzi.

- **Bustine** da 5 carte (3 comuni, 1 non comune, 1 rara o leggendaria): 3 in regalo al primo avvio, 1 gratis ogni 24 ore, 1 per ogni vittoria. Apertura carta per carta.
- **Versione olografica Grayskull** (6% delle carte): solo estetica, non cambia la forza.
- **Polvere di Eternia:** le copie oltre il massimo utile (3, o 1 per le Leggendarie) si sciolgono in Polvere; con la Polvere crei le carte che mancano (comune 20, non comune 40, rara 100, leggendaria 400).
- **Scelta della Maga:** una volta al giorno 5 carte coperte, ne scegli una.
- **Album** con filtri per fazione e Luoghi, carte mancanti in grigio, creazione dalla scheda della carta.
- **Costruttore di mazzi:** nome, 1 o 2 Vie, 30 carte, limiti di copie e di collezione controllati; i mazzi iniziali si possono copiare e modificare.
- Prima di giocare scegli quale mazzo usare; l'ultimo usato resta selezionato.
- La collezione parte dalle carte dei due mazzi iniziali; il profilo della v0.3.0 viene convertito senza perdere Gloria e vittorie.
- Test: logica di collezione, partite CPU con mazzi casuali che usano tutte le 40 carte, prova nel browser delle nuove schermate.

## v0.3.0 — 2026-11-26

Primo prototipo giocabile.

- Duello contro la CPU con le regole v0.2.0: 20 punti vita, Cristalli e cinque Vie, fasi del turno, attacco e blocco, Volo, Travolgere, Vigilanza, Carica.
- Scelta della fazione: Eroi ("Difensori di Grayskull", G+T) o Malvagi ("Orde di Snake Mountain", O+B).
- Trasformazioni (Adam → He-Man, Cringer → Battle Cat, Panthor → Panthor Scatenato), Magie Rapide e finestre di risposta in combattimento, grido "Per il potere di Grayskull!" con posta in Gloria.
- Tutte le 30 carte del set base più 8 Luoghi, comprese le vittorie alternative di Castello Grayskull e Snake Mountain.
- Due carte neutrali nuove (Guardia di Eternos, Mercenario di Eternia) per completare i mazzi a due Vie.
- Mulligan alla Magic, Armeria per Armi e Mezzi rimasti senza Guerriero, Gloria salvata sul dispositivo.
- App installabile (PWA) con icona GP e gioco offline; logo GP e versione a schermo.
- Build offuscata in `dist/` e pubblicazione automatica su GitHub Pages.
- Test: simulazioni CPU contro CPU e partita end-to-end nel browser.

## v0.2.0 — 2026-11-26

Regolamento con cuore Magic (documento di design).

## v0.1.0 — 2026-11-26

Primo regolamento, impostato alla Marvel Snap (documento di design).
