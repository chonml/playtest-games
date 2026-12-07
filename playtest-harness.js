/*
 * Playtest harness: the only line added to the upstream games, inserted identically
 * at the top of <head> in BOTH the original and the modified version of every game.
 * It changes nothing visible or playable.
 *
 * Contract:
 *  1. First-visitor state. On the first load of a given page path in a browser tab,
 *     clear this origin's localStorage, so no saved progress from another version
 *     (all versions share one origin on GitHub Pages) leaks into this one. Reloading
 *     the same page in the same tab keeps state, exactly as upstream.
 *  2. Optional `?seed=N` (non-negative integer). Replaces Math.random with a seeded
 *     PRNG (mulberry32) so AI trial i sees the same random content in both versions.
 *     Without the parameter the game's randomness is untouched.
 */
(function () {
  'use strict';

  try {
    var flag = 'playtest-fresh:' + location.pathname;
    if (!sessionStorage.getItem(flag)) {
      localStorage.clear();
      sessionStorage.setItem(flag, '1');
    }
  } catch (e) {
    // Storage is disabled (e.g. strict privacy mode): there is no saved state to clear.
  }

  var match = /[?&]seed=(\d+)/.exec(location.search);
  if (match) {
    var state = (parseInt(match[1], 10) >>> 0) || 1;
    Math.random = function () {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
})();
