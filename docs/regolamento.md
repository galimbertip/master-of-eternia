# Masters of Eternia TCG — Regolamento v0.2.0

> GPverse · documento completo e aggiornato: [Regolamento su Claude](https://claude.ai/artifact/32ZC5wxKU7aHQnp56JzbBi).
> Elenco carte generato dal codice: [carte.md](carte.md).

## In breve

Duello di carte alla **Magic: The Gathering** a tema He-Man, pensato per lo smartphone. Ogni giocatore parte con **20 punti vita**; i Guerrieri attaccano e bloccano, le Magie Rapide si giocano anche nel turno avversario. Si può giocare con gli **Eroi** o con i **Malvagi**.

Dagli altri giochi prendiamo solo i correttivi:

| Da | Cosa prendiamo |
| --- | --- |
| Magic: The Gathering | Il cuore: punti vita, attacco e blocco, fasi, colori del mana, istantanei, tap, Leggendarie |
| Pokémon TCG Pocket | Risorsa garantita ogni turno: niente mana screw |
| Legends of Runeterra | Campioni che si trasformano (Adam → He-Man) |
| Marvel Snap | Posta che si raddoppia (il grido) |
| Slay the Spire / Balatro | Campagna roguelike (versioni future) |

Principi: niente pay-to-win, niente sfortuna sulle risorse, partite da 10-15 minuti.

## Setup e vittoria

- **Si vince** portando l'avversario a 0 punti vita, se l'avversario deve pescare da un mazzo vuoto, o con le condizioni dei Luoghi leggendari.
- **Mazzo:** 30 carte, massimo 3 copie, 1 per le Leggendarie; una fazione e al massimo 2 Vie.
- **Mano iniziale:** 7 carte. Mulligan alla Magic: rimescoli, ripeschi 7 e metti 1 carta in fondo per ogni mulligan.
- **Chi inizia** è a caso e non pesca al primo turno.
- **Posta (Gloria):** 1 punto; raddoppia a ogni grido fino a 4. Chi si arrende perde la posta attuale.

## Cristalli e Vie del Potere

Ogni tuo turno ricevi un nuovo **Cristallo** (max 10) e scegli di quale Via è, tra le 2 del mazzo. Per pagare esaurisci i Cristalli; tornano pronti a inizio turno. I costi si scrivono come in Magic: `2G` = 2 qualsiasi + 1 Grayskull.

| Via | Sigla | Stile | Chi | Come in Magic |
| --- | --- | --- | --- | --- |
| Grayskull | G | Protezione, squadra | Solo Eroi | Bianco |
| Arcano | A | Magie, controllo, annullare | Entrambi | Blu |
| Bestia | B | Guerrieri grossi, Carica | Entrambi | Verde |
| Tecnologia | T | Armi, Mezzi, danni | Entrambi | Rosso + artefatti |
| Ombra | O | Distruzione, Corruzione | Solo Malvagi | Nero |

## Il turno

1. **Ripristino** — Cristalli e Guerrieri tornano pronti.
2. **Pesca** — 1 carta.
3. **Cristallo** — ne ricevi uno e scegli la Via.
4. **Fase principale** — giochi Guerrieri, Armi, Mezzi, Magie, Luoghi.
5. **Combattimento** — dichiari gli attaccanti, l'avversario blocca, finestre di risposta (prima chi difende, poi chi attacca), danni.
6. **Seconda fase principale**.
7. **Fine turno** — i danni spariscono, scarti fino a 7 carte.

**Combattimento.** Un Guerriero appena entrato non attacca (salvo Carica). Chi attacca si esaurisce (salvo Vigilanza). Ogni Guerriero pronto può bloccare un attaccante; più bloccanti sullo stesso attaccante sono ammessi. Volo si blocca solo con Volo. Travolgere manda al giocatore il danno in eccesso.

**Magie Rapide** e abilità (Trasformazione, La Maga) si usano nella fase principale e nelle finestre di risposta del combattimento.

## Tipi di carta

| Tipo | In Magic | Note |
| --- | --- | --- |
| Guerriero | Creatura | Attacco/Difesa, attacca e blocca |
| Arma / Mezzo | Equipaggiamento | Se il Guerriero muore, va nell'**Armeria**: puoi spostarlo pagando Equipaggia |
| Magia | Stregoneria | Solo nella tua fase principale |
| Magia Rapida | Istantaneo | In qualsiasi momento in cui hai la parola |
| Luogo | Incantesimo globale | Uno solo in gioco, condiviso; il nuovo scaccia il vecchio |

## Meccaniche firma

- **Trasformazione:** Adam → He-Man pagando `3G` in qualsiasi momento (gratis con la Spada del Potere); Cringer → Battle Cat se controlli He-Man; Panthor → Panthor Scatenato se controlli Skeletor.
- **"Per il potere di Grayskull!"** — una volta a partita raddoppi la posta; l'avversario accetta o si ritira perdendo la posta di prima.

Parole chiave: Carica, Volo, Travolgere, Vigilanza, Entrata, Costante, Esaurisci, Squadra (+1/+1 con almeno altri 2 Guerrieri della tua fazione), Corruzione X (−X/−X fino a fine turno), Trasformazione.

## Collezione (dalla v0.4.0)

- **Bustine:** 5 carte (3 comuni, 1 non comune, 1 rara o leggendaria). 3 in regalo all'inizio, 1 al giorno, 1 per vittoria.
- **Rarità:** comune, non comune, rara, leggendaria, più la versione olografica Grayskull. La rarità non rende una carta più forte.
- **Polvere di Eternia:** le copie oltre il massimo si sciolgono (comune 5, non comune 10, rara 25, leggendaria 100); creare una carta costa comune 20, non comune 40, rara 100, leggendaria 400.
- **Scelta della Maga:** una volta al giorno scegli 1 carta tra 5 coperte.
- **Mazzi personali:** 30 carte, una fazione, 1 o 2 Vie, solo carte che possiedi.

## Note sul prototipo

- La "pila" è semplificata: una Magia può essere annullata da Incanto Respinto, ma non si risponde a una risposta.
- Le finestre di risposta ci sono solo in combattimento (dopo i blocchi), non dopo ogni singola giocata.
- La CPU gioca sempre con i mazzi iniziali; la campagna arriva nella v0.5.0.
