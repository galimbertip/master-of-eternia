/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: main.js — schermate (avvio, menu, partita, fine) e PWA
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const STORE_KEY = 'moe.profile';

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage non disponibile */ }
    return { gloria: 0, wins: 0, losses: 0, name: 'Giocatore' };
  }

  function saveProfile(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) { /* ignora */ }
  }

  const App = {
    root: null,
    profile: loadProfile(),
    lastSide: 'eroi',

    init() {
      this.root = document.getElementById('app');
      this.root.addEventListener('click', (e) => {
        const el = e.target.closest('[data-nav]');
        if (!el) return;
        const nav = el.dataset.nav;
        if (nav === 'menu') this.showMenu();
        else if (nav === 'play-eroi') this.startGame('eroi');
        else if (nav === 'play-malvagi') this.startGame('malvagi');
        else if (nav === 'rematch') this.startGame(this.lastSide);
        else if (nav === 'rules') this.showRules();
      });
      this.showSplash();
      this.registerSW();
    },

    brandFooter() {
      return '<footer class="brandfoot">' + MOE.GP_LOGO_SVG(22) + '<span>' + MOE.GP_BRAND + ' · ' + MOE.versionLabel() + '</span></footer>';
    },

    showSplash() {
      this.root.innerHTML =
        '<div class="screen splash" data-nav="menu">' +
        '<div class="splash-logo">' + MOE.GP_LOGO_SVG(140) + '</div>' +
        '<div class="gp-present">GPverse presenta</div>' +
        '<h1>Masters of Eternia</h1><div class="subtitle">Trading Card Game</div>' +
        '<div class="tap">Tocca per iniziare</div>' +
        '<div class="ver">' + MOE.versionLabel() + '</div></div>';
    },

    showMenu() {
      const pr = this.profile;
      const de = MOE.STARTER_DECKS.eroi, dm = MOE.STARTER_DECKS.malvagi;
      const vie = (d) => d.vie.map((v) => '<i class="pip" style="background:' + MOE.VIE[v].color + '">' + v + '</i>').join('');
      this.root.innerHTML =
        '<div class="screen menu">' +
        '<header class="mhead">' + MOE.GP_LOGO_SVG(44) + '<div><h2>Masters of Eternia</h2><div class="gloria">🏆 ' + pr.gloria + ' Gloria · ' + pr.wins + 'V ' + pr.losses + 'S</div></div></header>' +
        '<p class="pick">Scegli da che parte stare</p>' +
        '<div class="sides">' +
        '<button class="side eroi" data-nav="play-eroi"><span class="sicon">💪</span><b>Eroi</b><span>' + de.name + '</span><span class="svie">' + vie(de) + '</span></button>' +
        '<button class="side malvagi" data-nav="play-malvagi"><span class="sicon">💀</span><b>Malvagi</b><span>' + dm.name + '</span><span class="svie">' + vie(dm) + '</span></button>' +
        '</div>' +
        '<button class="btn ghost wide" data-nav="rules">📜 Regole rapide</button>' +
        '<p class="note">Partita rapida contro la CPU. Collezione e campagna arrivano nelle prossime versioni.</p>' +
        this.brandFooter() + '</div>';
    },

    showRules() {
      this.root.innerHTML =
        '<div class="screen rules"><h2>Regole rapide</h2>' +
        '<ul>' +
        '<li><b>Obiettivo:</b> porta l\'avversario da 20 a 0 punti vita.</li>' +
        '<li><b>Cristalli:</b> ogni turno ne ricevi uno nuovo (max 10) e scegli la sua Via. I costi si leggono come in Magic: <code>2G</code> = 2 qualsiasi + 1 Grayskull.</li>' +
        '<li><b>Turno:</b> Ripristino → Pesca → Cristallo → Fase principale → Combattimento → Seconda fase → Fine.</li>' +
        '<li><b>Attacco:</b> tocca i tuoi Guerrieri che attaccano. Un Guerriero appena schierato non attacca, salvo Carica.</li>' +
        '<li><b>Blocco:</b> tocca un tuo Guerriero, poi l\'attaccante da bloccare. Chi ha Volo si blocca solo con Volo.</li>' +
        '<li><b>Magie Rapide</b> e la Trasformazione di Adam si usano anche durante il combattimento.</li>' +
        '<li><b>📣 Grido:</b> una volta a partita raddoppi la posta in Gloria; l\'avversario accetta o si ritira.</li>' +
        '<li><b>Luoghi:</b> ne resta in gioco uno solo. Castello Grayskull e Snake Mountain danno vittorie alternative.</li>' +
        '<li>Tocca una carta per leggerla per intero.</li>' +
        '</ul><button class="btn primary wide" data-nav="menu">Indietro</button>' + this.brandFooter() + '</div>';
    },

    startGame(side) {
      this.lastSide = side;
      const enemySide = side === 'eroi' ? 'malvagi' : 'eroi';
      this.root.innerHTML = '<div class="screen game" id="game"></div>';
      const ui = new MOE.GameUI(document.getElementById('game'));
      const human = new MOE.HumanController(ui);
      const cpu = new MOE.CpuController({ delay: 550 });
      const game = new MOE.Game({
        decks: [MOE.STARTER_DECKS[side], MOE.STARTER_DECKS[enemySide]],
        controllers: [human, cpu],
        names: [this.profile.name || 'Giocatore', enemySide === 'eroi' ? 'CPU · Eroi' : 'CPU · Malvagi'],
        onUpdate: () => ui.render(),
        onLog: () => {}
      });
      ui.start(game, human);
      game.run().then((res) => this.onGameEnd(game, ui, res)).catch((e) => {
        console.error(e);
        ui.showModal('<h3>Errore</h3><p>' + String(e && e.message) + '</p><div class="mbtns"><button class="btn primary" data-nav="menu">Menu</button></div>');
      });
    },

    onGameEnd(game, ui, res) {
      const won = res.winner === 0;
      const pr = this.profile;
      if (won) { pr.gloria += res.stake; pr.wins++; } else { pr.gloria = Math.max(0, pr.gloria - res.stake); pr.losses++; }
      saveProfile(pr);
      ui.render();
      ui.showModal(
        '<div class="endbox ' + (won ? 'win' : 'lose') + '">' + MOE.GP_LOGO_SVG(56) +
        '<h2>' + (won ? 'Vittoria!' : 'Sconfitta') + '</h2>' +
        '<p>' + res.reason + '</p>' +
        '<p class="gl">' + (won ? '+' : '−') + res.stake + ' Gloria · totale ' + pr.gloria + '</p>' +
        '<div class="mbtns col"><button class="btn primary" data-nav="rematch">Rivincita</button>' +
        '<button class="btn ghost" data-nav="menu">Menu</button></div></div>');
    },

    registerSW() {
      try {
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
          navigator.serviceWorker.register('sw.js').catch(() => {});
        }
      } catch (e) { /* ambiente senza service worker */ }
    }
  };

  MOE.App = App;
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  }
})(globalThis.MOE = globalThis.MOE || {});
