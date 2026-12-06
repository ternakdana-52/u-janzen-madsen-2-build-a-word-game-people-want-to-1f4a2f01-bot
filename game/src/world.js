// Wordforge's rules, with no drawing and no input in them: the world is a
// rack of word pieces, a clock, sparks and a score. A forge is two pieces
// picked in order; when they make a real compound word the pieces are spent,
// the word scores, and two fresh pieces drop in. The twist is the chain:
// a forge that shares a piece with the forge just before it links on, and
// each link multiplies the next word's points.
import {
  LOCKOUT_SECONDS,
  MESSAGE_SECONDS,
  POINTS_PER_LETTER,
  RACK_SIZE,
  ROUND_SECONDS,
  SPARKS,
} from './config.js';
import { buildForgeBook, COMPOUNDS, DECOYS, forgeKey } from './words.js';
import { shuffle } from './random.js';

export const EVENT_FORGE = 1;
export const EVENT_MISS = 2;
export const EVENT_OVER = 4;
export const EVENT_LEVEL = 8;

const BOOK = buildForgeBook();

/** The two parts of every compound, each part once per compound it is in. */
function allParts() {
  const parts = [];
  for (const [first, second] of COMPOUNDS) {
    parts.push(first, second);
  }
  return parts;
}

export function createWorld(random) {
  const state = {
    rack: [], // { id, text, hot } — hot tiles double a forge's points
    selected: -1, // rack index of the first pick, or -1
    focus: 0, // rack index the keyboard cursor sits on
    score: 0,
    best: 0,
    forges: 0,
    streak: 0,
    chain: 0, // links in the current chain (0 = no chain running)
    chainParts: [], // parts of the last forged word, for chain checks
    sparks: SPARKS,
    timeLeft: ROUND_SECONDS,
    level: 1,
    lockout: 0,
    message: '',
    messageKind: '', // 'good' | 'bad' | 'info'
    messageTime: 0,
    lastForge: null, // { first, second, word, points, chained }
    forgedWords: [], // last forged words, newest last (for the history strip)
    over: false,
    overReason: '', // 'time' | 'sparks'
    bestChain: 0,
    nextId: 1,
  };

  let deck = [];
  let hotId = -1;

  function drawDeck() {
    if (deck.length === 0) {
      deck = shuffle(allParts().concat(DECOYS, DECOYS), random);
    }
    return deck.pop();
  }

  function makeTile(text) {
    const tile = { id: state.nextId, text, hot: false };
    state.nextId += 1;
    return tile;
  }

  function markHot() {
    for (const tile of state.rack) tile.hot = false;
    hotId = -1;
    if (state.level < 2) return;
    const index = Math.floor(random() * state.rack.length);
    state.rack[index].hot = true;
    hotId = state.rack[index].id;
  }

  /** A rack index whose piece pairs with some other piece on the rack, or -1. */
  function findPair() {
    for (let i = 0; i < state.rack.length; i += 1) {
      for (let j = 0; j < state.rack.length; j += 1) {
        if (i === j) continue;
        if (BOOK.has(forgeKey(state.rack[i].text, state.rack[j].text))) return i;
      }
    }
    return -1;
  }

  /** Keep the rack playable: at least one forgeable pair must be on it. */
  function ensurePair() {
    if (findPair() !== -1) return;
    // Swap a dud (or a random tile) for the partner of a live piece.
    const live = state.rack.findIndex((tile) => {
      for (const [first, second] of COMPOUNDS) {
        if (first === tile.text || second === tile.text) return true;
      }
      return false;
    });
    const dud = state.rack.findIndex((tile) => DECOYS.includes(tile.text));
    const slot = dud !== -1 ? dud : Math.floor(random() * state.rack.length);
    if (live === -1 || live === slot) {
      const [first, second] = COMPOUNDS[Math.floor(random() * COMPOUNDS.length)];
      state.rack[slot] = makeTile(first);
      const other = (slot + 1) % state.rack.length;
      state.rack[other] = makeTile(second);
    } else {
      const piece = state.rack[live].text;
      const match = COMPOUNDS.find(([first, second]) => first === piece || second === piece);
      const partner = match[0] === piece ? match[1] : match[0];
      state.rack[slot] = makeTile(partner);
    }
  }

  function refill(count) {
    for (let n = 0; n < count; n += 1) {
      state.rack.push(makeTile(drawDeck()));
    }
    ensurePair();
  }

  function say(text, kind) {
    state.message = text;
    state.messageKind = kind;
    state.messageTime = MESSAGE_SECONDS;
  }

  function reset() {
    state.rack = [];
    state.selected = -1;
    state.focus = 0;
    state.score = 0;
    state.forges = 0;
    state.streak = 0;
    state.chain = 0;
    state.chainParts = [];
    state.sparks = SPARKS;
    state.timeLeft = ROUND_SECONDS;
    state.level = 1;
    state.lockout = 0;
    state.message = '';
    state.messageKind = '';
    state.messageTime = 0;
    state.lastForge = null;
    state.forgedWords = [];
    state.over = false;
    state.overReason = '';
    state.bestChain = 0;
    state.nextId = 1;
    deck = [];
    hotId = -1;
    // Open with one whole compound on the rack, so the first forge is visible.
    const [first, second] = COMPOUNDS[Math.floor(random() * COMPOUNDS.length)];
    state.rack.push(makeTile(first), makeTile(second));
    refill(RACK_SIZE - 2);
    markHot();
  }

  function levelFor(forges) {
    return 1 + Math.floor(forges / 5);
  }

  function tryForge(firstIndex, secondIndex) {
    const first = state.rack[firstIndex];
    const second = state.rack[secondIndex];
    const word = BOOK.get(forgeKey(first.text, second.text));
    if (word === undefined) {
      // The reverse order is a word: teach the order, don't just punish.
      const reversed = BOOK.get(forgeKey(second.text, first.text));
      state.sparks -= 1;
      state.streak = 0;
      state.chain = 0;
      state.chainParts = [];
      state.lockout = LOCKOUT_SECONDS;
      state.selected = -1;
      if (reversed !== undefined) {
        say(`${second.text} + ${first.text} = ${reversed} — order matters! −1 spark`, 'bad');
      } else {
        say(`${first.text} + ${second.text} is not a word — −1 spark`, 'bad');
      }
      if (state.sparks <= 0) {
        state.sparks = 0;
        state.over = true;
        state.overReason = 'sparks';
        return EVENT_MISS | EVENT_OVER;
      }
      return EVENT_MISS;
    }

    let points = POINTS_PER_LETTER * word.length;
    const chained = state.chainParts.includes(first.text) || state.chainParts.includes(second.text);
    if (chained) state.chain += 1;
    else state.chain = 0;
    if (state.chain > state.bestChain) state.bestChain = state.chain;
    const multiplier = 1 + state.chain;
    points *= multiplier;
    const hot = first.hot || second.hot;
    if (hot) points *= 2;
    state.score += points;
    state.forges += 1;
    state.streak += 1;
    state.chainParts = [first.text, second.text];
    state.lastForge = { first: first.text, second: second.text, word, points, chained, hot };
    state.forgedWords.push(word);
    if (state.forgedWords.length > 6) state.forgedWords.shift();
    say(
      `${first.text} + ${second.text} = ${word}! +${points}${chained ? ` — chain ×${multiplier}` : ''}${hot ? ' — HOT ×2' : ''}`,
      'good',
    );

    // Spend both pieces and drop in fresh ones.
    const spent = new Set([first.id, second.id]);
    state.rack = state.rack.filter((tile) => !spent.has(tile.id));
    state.selected = -1;
    if (state.focus >= state.rack.length) state.focus = 0;
    refill(2);
    markHot();

    const newLevel = levelFor(state.forges);
    if (newLevel > state.level) {
      state.level = newLevel;
      say(`${state.lastForge.word} forged! Level ${newLevel} — a tile burns hot!`, 'info');
      return EVENT_FORGE | EVENT_LEVEL;
    }
    return EVENT_FORGE;
  }

  /** Pick tile `index`: first pick selects, second pick tries the forge. */
  function selectTile(index) {
    if (state.over || state.lockout > 0) return 0;
    if (index < 0 || index >= state.rack.length) return 0;
    state.focus = index;
    if (state.selected === -1) {
      state.selected = index;
      return 0;
    }
    if (state.selected === index) {
      state.selected = -1;
      return 0;
    }
    return tryForge(state.selected, index);
  }

  function moveFocus(delta) {
    if (state.rack.length === 0) return;
    state.focus = (state.focus + delta + state.rack.length) % state.rack.length;
  }

  /** Advance the clock and message timers; `playing` pauses the clock on title. */
  function step(dt, playing) {
    if (state.over) return 0;
    if (state.lockout > 0) state.lockout = Math.max(0, state.lockout - dt);
    if (state.messageTime > 0) {
      state.messageTime -= dt;
      if (state.messageTime <= 0) state.message = '';
    }
    if (!playing) return 0;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      state.overReason = 'time';
      return EVENT_OVER;
    }
    return 0;
  }

  reset();

  /** Non-mutating check: would picking `first` then `second` forge a word? */
  function probeForge(first, second) {
    if (first < 0 || second < 0 || first >= state.rack.length || second >= state.rack.length) return false;
    return BOOK.has(forgeKey(state.rack[first].text, state.rack[second].text));
  }

  /** A pair that forges in neither order (a genuine miss), or null. */
  function findDudPair() {
    for (let i = 0; i < state.rack.length; i += 1) {
      for (let j = 0; j < state.rack.length; j += 1) {
        if (i === j) continue;
        if (!probeForge(i, j) && !probeForge(j, i)) return [i, j];
      }
    }
    return null;
  }

  return {
    state,
    reset,
    step,
    selectTile,
    moveFocus,
    findPair,
    probeForge,
    findDudPair,
    setBest(value) {
      state.best = value;
    },
  };
}
