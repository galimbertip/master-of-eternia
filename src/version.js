/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  (c) GP — tutti i diritti riservati
 *  File: version.js — unica fonte di verità per marchio e versione
 * ============================================================
 */
(function (MOE) {
  'use strict';

  // Formato V.major.minor.patch
  MOE.APP_VERSION = '0.3.0';
  MOE.GP_BRAND = 'GPverse';
  MOE.APP_NAME = 'Masters of Eternia TCG';
  MOE.RULES_VERSION = '0.2.0';

  MOE.versionLabel = function () {
    return 'v' + MOE.APP_VERSION;
  };
})(globalThis.MOE = globalThis.MOE || {});
