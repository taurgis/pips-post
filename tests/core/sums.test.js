/** The sums, the three answers, the pictures, the tips and the round (src/core/). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { choices } from '../../src/core/choices.js';
import { hint } from '../../src/core/hint.js';
import { picture } from '../../src/core/picture.js';
import { answer, helped, LETTERS, MOST_BACK, MOST_KEPT, outcome, startRound } from '../../src/core/round.js';
import { AREAS, keyOf, STEPS, sumOf } from '../../src/core/steps.js';
import { setLocale, t } from '../../src/i18n/index.js';
import { SIGNS, stepName, sumText, tipText, wholeSum } from '../../src/i18n/sums.js';
import messages from '../../src/i18n/sums-messages.js';
import { dice } from '../helpers/fakes.mjs';

const each = (run) => {
  for (const step of STEPS) {
    const roll = dice(7);
    for (let i = 0; i < 3000; i++) run(step.sum(roll), step, roll);
  }
};
const RIGHT = {
  plus: (a, b) => a + b, minus: (a, b) => a - b, times: (a, b) => a * b, divide: (a, b) => a / b,
  rest: (a, b) => a % b, whole: (a, b) => Math.floor(a / b), fill: (a, b) => b - a,
};

test('every sum is right and stays within its step', () =>
  each((sum, step) => {
    assert.equal(sum.answer, RIGHT[sum.op](sum.a, sum.b));
    assert.ok(Number.isInteger(sum.answer) && sum.answer >= 0);
    assert.ok(Math.max(sum.a, sum.b, sum.answer) <= step.most, `${step.id} ${keyOf(sum)}`);
    assert.ok(step.most <= AREAS.find((area) => area.id === step.area).most);
    if (sum.op === 'rest') assert.equal(sum.whole * sum.b + sum.answer, sum.a);
    if (sum.op === 'whole') {
      assert.equal(sum.answer * sum.b + sum.left, sum.a);
      assert.ok(sum.left > 0 && sum.left < sum.b, keyOf(sum));
    }
    assert.deepEqual(sumOf(keyOf(sum)), sum);
  }));

test('a save with something else in it gives no sum', () => {
  for (const key of ['', 'plus', 'minus 3 5', 'divide 7 2', 'divide 7 0', 'rest 7 0', 'whole 20 5', 'whole 7 0', 'fill 10 7', 'fill 7 7', 'times 2 2; x', 'power 2 2']) assert.equal(sumOf(key), null);
});

test('three different answers, one of them right', () =>
  each((sum, step, roll) => {
    const three = choices(sum, roll);
    assert.equal(new Set(three).size, 3);
    assert.ok(three.includes(sum.answer) && three.every((n) => Number.isInteger(n) && n >= 0));
    assert.deepEqual(
      three,
      [...three].sort((x, y) => x - y),
    );
  }));

test('every sum of the steps up to twenty comes as often as any other', () => {
  for (const id of ['plus-10', 'minus-10', 'plus-20-easy', 'minus-20-easy', 'plus-20', 'minus-20', 'fill-20']) {
    const roll = dice(29);
    const times = new Map();
    for (let i = 0; i < 60000; i++) {
      const key = keyOf(STEPS.find((step) => step.id === id).sum(roll));
      times.set(key, (times.get(key) ?? 0) + 1);
    }
    const mean = 60000 / times.size;
    for (const [key, n] of times) assert.ok(n > mean * 0.8 && n < mean * 1.2, `${id} ${key}: ${n} of ${mean.toFixed(0)}`);
  }
});

test('no sum of a larger step comes much more often than the others', () => {
  for (const id of ['plus-100-easy', 'minus-100-easy', 'plus-1000-easy', 'minus-1000-easy']) {
    const roll = dice(31);
    const times = new Map();
    for (let i = 0; i < 40000; i++) {
      const key = keyOf(STEPS.find((step) => step.id === id).sum(roll));
      times.set(key, (times.get(key) ?? 0) + 1);
    }
    assert.ok(Math.max(...times.values()) < 40000 * 0.012, id);
  }
});

test('no wrong answer goes above the highest number of the step', () =>
  each((sum, step, roll) => {
    const three = choices(sum, roll, step.most);
    assert.equal(new Set(three).size, 3);
    assert.ok(three.includes(sum.answer) && three.every((n) => n >= 0 && n <= step.most), `${step.id} ${keyOf(sum)}: ${three}`);
  }));

test('in the rounds a child plays, the answer stands left, in the middle and right about as often', () => {
  for (const step of STEPS) {
    const roll = dice(37);
    const at = [0, 0, 0];
    for (let i = 0; i < 600; i++) {
      for (const { sum, options } of startRound(step.id, { way: 'pick', dice: roll }).letters) {
        at[options.indexOf(sum.answer)]++;
        assert.ok(options.every((n) => n <= step.most), `${step.id} ${options}`);
      }
    }
    for (const n of at) assert.ok(n / (600 * 8) > 0.29 && n / (600 * 8) < 0.38, `${step.id} ${at}`);
  }
});

test('nothing left is asked once a round at most', () => {
  const roll = dice(41);
  for (let i = 0; i < 600; i++) {
    const zeros = startRound('minus-10', { way: 'pick', dice: roll, kept: { 'minus-10': ['minus 3 3', 'minus 5 5', 'minus 9 9'] } })
      .letters.filter(({ sum }) => sum.answer === 0);
    assert.ok(zeros.length <= 1);
  }
});

test('the place says nothing about the answer', () => {
  for (const step of STEPS) {
    const roll = dice(11);
    const at = [0, 0, 0];
    for (let i = 0; i < 6000; i++) {
      const sum = step.sum(roll);
      at[choices(sum, roll).indexOf(sum.answer)]++;
    }
    // Under an answer of 0 or 1 there is too little, so minus up to 10 leans to the left.
    const least = step.id === 'minus-10' ? 0.15 : 0.24;
    for (const n of at) assert.ok(n / 6000 > least && n / 6000 < 0.5, `${step.id} ${at}`);
  }
});

/** A ten or a hundred is filled up, or gone back past. Whole tens count in hundreds, by the step they are in. */
const bridged = ({ op, a, b }, unit) => {
  const [x, y] = [(a / unit) % 10, (b / unit) % 10];
  return op === 'plus' ? y > 0 && x + y >= 10 : x < y;
};

test('an easy step never has a bridge, and the hard one beside it always', () => {
  // Up to twenty a ten may be reached, not passed: 13 + 7 and 20 - 6 are easy.
  const passed = (sum) => (sum.op === 'plus' ? (sum.a % 10) + (sum.b % 10) > 10 : sum.answer < 10 && sum.a > 10);
  const kinds = [
    ['plus-20', passed], ['minus-20', passed],
    ['plus-100', (sum) => bridged(sum, 1)], ['minus-100', (sum) => bridged(sum, 1)],
    ['plus-1000', (sum) => bridged(sum, 10)], ['minus-1000', (sum) => bridged(sum, 10)],
  ];
  const stepOfId = (id) => STEPS.find((step) => step.id === id);
  // In the easy steps up to a hundred and a thousand not even a ten is filled up: 43 + 7 is not there.
  const places = (sum) => [1, 10, 100].some((unit) => {
    const [x, y] = [Math.floor(sum.a / unit) % 10, Math.floor(sum.b / unit) % 10];
    return sum.op === 'plus' ? x + y >= 10 : x < y;
  });
  for (const [id, hard] of kinds) {
    const easy = id === 'plus-20' || id === 'minus-20' ? passed : places;
    const roll = dice(13);
    for (let i = 0; i < 20000; i++) {
      const sum = stepOfId(id).sum(roll);
      assert.ok(hard(sum), `${id} ${keyOf(sum)}`);
      const soft = stepOfId(`${id}-easy`).sum(roll);
      assert.ok(!easy(soft), `${id}-easy ${keyOf(soft)}`);
    }
  }
});

test('all tables are really all of them', () => {
  for (const [id, table] of [['times-all', 'b'], ['divide-all', 'b']]) {
    const roll = dice(17);
    const seen = new Set();
    for (let i = 0; i < 3000; i++) seen.add(STEPS.find((step) => step.id === id).sum(roll)[table]);
    assert.deepEqual([...seen].sort((x, y) => x - y), [2, 3, 4, 5, 6, 7, 8, 9, 10], id);
  }
});

test('dividing starts from the times table: its tip and its picture', () => {
  setLocale('nl');
  const sum = sumOf('divide 20 5');
  assert.equal(tipText(hint(sum)), '? × 5 = 20. Hoeveel rijen van 5 zijn samen 20?');
  // Four rows of five, the same things as 4 x 5.
  assert.deepEqual(picture(sum), picture(sumOf('times 4 5')));
  const left = picture(sumOf('rest 17 5'));
  const [rows, rest] = ['left', 'other'].map((want) => left.things.filter((thing) => (thing.look === 'left') === (want === 'other')));
  assert.equal(rows.length, 15);
  assert.ok(rest.every((thing) => thing.y > Math.max(...rows.map((row) => row.y))), 'what is left stands under the rows');
});

test('the tables have nought: its sums, its three answers and its tip', () => {
  const tables = STEPS.filter(({ id }) => /^(times|divide)-(\d+|all|2-5-10)$/.test(id));
  assert.equal(tables.length, 17);
  for (const step of tables) {
    const roll = dice(43);
    assert.ok(Array.from({ length: 300 }, () => step.sum(roll)).some((sum) => sum.a === 0 && sum.answer === 0), step.id);
    for (let i = 0; i < 300; i++) {
      assert.ok(startRound(step.id, { way: 'pick', dice: roll }).letters.filter(({ sum }) => sum.answer === 0).length <= 1, step.id);
    }
  }
  const roll = dice(47);
  setLocale('nl');
  for (const key of ['times 0 5', 'times 0 10', 'divide 0 5', 'divide 0 10']) {
    const sum = sumOf(key);
    assert.deepEqual(choices(sum, roll, 100), [0, 1, sum.b], key);
    assert.match(hint(sum).key, /^hint\.(noRows|noneIn)$/, key);
  }
  assert.equal(tipText(hint(sumOf('times 0 5'))), 'Geen enkele rij van 5. Hoeveel is dat samen?');
  assert.equal(wholeSum(sumOf('divide 0 5'), 0), '0 : 5 = 0');
});

test('dividing by 10 and 100 has blocks, and mistakes of ten times too much or too little', () => {
  for (const [key, size] of [['divide 340 10', 'hundred'], ['divide 600 100', 'hundred']]) {
    const sum = sumOf(key);
    assert.ok(picture(sum).things.some((thing) => thing.size === size), key);
    assert.match(hint(sum).key, /^hint\.(tensIn|hundredsIn)$/);
  }
  const roll = dice(19);
  const seen = new Set();
  for (let i = 0; i < 500; i++) choices(sumOf('divide 400 10'), roll).forEach((n) => seen.add(n));
  assert.ok(seen.has(4) && seen.has(400), [...seen].join(' '));
});

test('the whole sum reads in the right order, whatever is open', () => {
  setLocale('nl');
  const said = (key) => wholeSum(sumOf(key), sumOf(key).answer);
  assert.equal(said('plus 8 6'), '8 + 6 = 14');
  assert.equal(said('fill 7 10'), '7 + 3 = 10');
  assert.equal(said('rest 17 5'), '17 : 5 = 3 rest 2');
  assert.equal(said('whole 17 5'), '17 : 5 = 3 rest 2');
  assert.equal(wholeSum(sumOf('fill 8 14'), '?'), '8 + ? = 14');
  assert.equal(wholeSum(sumOf('whole 17 5'), '?'), '17 : 5 = ? rest 2');
});

test('the open place elsewhere: the new sums, their tips and their likely mistakes', () => {
  const roll = dice(23);
  const bs = new Set();
  for (let i = 0; i < 4000; i++) {
    const ten = STEPS.find((step) => step.id === 'fill-10').sum(roll);
    bs.add(ten.b);
    const twenty = STEPS.find((step) => step.id === 'fill-20').sum(roll);
    assert.ok(twenty.a <= 9 && twenty.b > 10 && twenty.answer <= 9, keyOf(twenty));
  }
  assert.deepEqual([...bs].sort((x, y) => x - y), [5, 6, 7, 8, 9, 10]);
  const rest = Array.from({ length: 200 }, () => STEPS.find((step) => step.id === 'rest').sum(roll).op);
  assert.ok(rest.includes('rest') && rest.includes('whole'));
  setLocale('nl');
  assert.equal(tipText(hint(sumOf('fill 7 10'))), 'Begin bij 7 en tel door tot 10. Hoeveel komen er bij?');
  assert.equal(tipText(hint(sumOf('fill 8 14'))), 'Eerst tot 10: dat is 2. Hoeveel dan nog tot 14? Tel ze samen.');
  const seen = new Set();
  for (let i = 0; i < 500; i++) choices(sumOf('fill 8 14'), roll).forEach((n) => seen.add(n));
  assert.ok([5, 7, 14, 22].every((n) => seen.has(n)), [...seen].join(' '));
});

test('a sum without a bridge gets no tip about filling up to ten', () => {
  for (const key of ['plus 13 4', 'plus 10 6', 'plus 13 7', 'plus 12 8', 'minus 17 4', 'minus 20 6', 'minus 20 10']) {
    const { key: tip, vars } = hint(sumOf(key));
    assert.ok(tip === 'hint.countOn' || tip === 'hint.takeAway', `${key} ${tip}`);
    assert.ok(Object.values(vars).every((n) => n > 0), key);
  }
});

test('the picture holds as many as the sum says', () =>
  each((sum) => {
    const p = picture(sum);
    if (p.kind === 'line') {
      assert.equal(p.jumps[0].from, sum.a);
      assert.equal(p.jumps.at(-1).to, sum.answer);
      assert.ok(p.jumps.length <= 3);
      p.jumps.forEach((jump, i) => {
        assert.notEqual(jump.from, jump.to);
        if (i) assert.equal(jump.from, p.jumps[i - 1].to);
      });
      return;
    }
    const count = (look) => p.things.filter((thing) => !look || thing.look === look).reduce((n, thing) => n + { one: 1, ten: 10, hundred: 100 }[thing.size], 0);
    if (sum.op === 'minus') {
      assert.equal(count('first'), sum.answer);
      assert.equal(count('gone'), sum.b);
    } else if (sum.op === 'fill') {
      assert.equal(count('first'), sum.a);
      assert.equal(count('gone'), sum.answer);
    } else if ((sum.op === 'times' || sum.op === 'divide') && sum.a === 0) {
      // Nought has one row of empty places: nothing to count, and still a picture.
      assert.equal(count('gone'), sum.b);
      assert.equal(count(), sum.b);
    } else assert.equal(count(), { plus: sum.answer, times: sum.answer, divide: sum.a, rest: sum.a, whole: sum.a }[sum.op]);
    if (sum.op === 'rest') assert.equal(count('left'), sum.answer);
    if (sum.op === 'whole') assert.equal(count('left'), sum.left);
    // Nothing lies on anything else.
    assert.equal(new Set(p.things.map((thing) => `${thing.x} ${thing.y}`)).size, p.things.length);
  }));

test('every sum has a tip, in every language that has texts', () => {
  const named = Object.keys(messages);
  each((sum) => {
    const { key, vars } = hint(sum);
    for (const lang of named) {
      setLocale(lang);
      const text = tipText({ key, vars });
      assert.ok(Object.values(vars).every((n) => n > 0), `${key} ${JSON.stringify(vars)}`);
      assert.ok(text !== `sums.${key}` && !/undefined|\{/.test(text), `${lang} ${key} ${text}`);
      const { before, after } = sumText(sum);
      if (sum.op === 'fill') assert.ok(before.endsWith('+') && after === `= ${sum.b}`);
      else if (sum.op === 'whole') assert.ok(before.endsWith('=') && after === `${t('sums.sum.rest')} ${sum.left}`);
      else assert.ok(before.endsWith(sum.op === 'rest' ? t('sums.sum.rest') : '=') && after === '');
    }
  });
});

test('every language has the same texts, signs of its own, and a name for every step', () => {
  const keys = (tree, at = '') => Object.entries(tree).flatMap(([k, v]) => (typeof v === 'string' ? [at + k] : keys(v, `${at}${k}.`))).sort();
  for (const lang of Object.keys(messages)) {
    assert.deepEqual(keys(messages[lang]), keys(messages.en), lang);
    assert.ok(SIGNS[lang], lang);
    setLocale(lang);
    for (const step of STEPS) assert.ok(!stepName(step.id).startsWith('sums.'), `${lang} ${step.id}`);
  }
});

const play = (round, roll, wrongAt = () => 0) => {
  const asked = [];
  for (let n = 0; !round.over; n++) {
    assert.ok(n < 40, 'a round ends');
    const { sum } = round.letters[round.at];
    asked.push(keyOf(sum));
    for (let w = 0; w < wrongAt(n); w++) {
      const out = answer(round, sum.answer + 1 + w, roll);
      assert.equal(out.what, w === 0 ? 'hint' : 'told');
      assert.equal(out.round.at, round.at, 'nobody is sent on without the answer');
      round = out.round;
    }
    const out = answer(round, sum.answer, roll);
    assert.equal(out.what, 'right');
    round = out.round;
  }
  return { round, asked };
};

test('eight different sums, and a round without mistakes', () => {
  for (const step of STEPS)
    for (const way of ['pick', 'type']) {
      const roll = dice(5);
      const { round, asked } = play(startRound(step.id, { way, dice: roll }), roll);
      assert.equal(new Set(asked).size, LETTERS);
      assert.deepEqual(outcome(round), { first: 8, of: 8, stamp: way === 'type', ready: true });
      assert.deepEqual(round.kept, { [step.id]: [] });
    }
});

test('the question button is free, and only the stamp knows of it', () => {
  const roll = dice(5);
  const { round } = play(helped(startRound('plus-20', { way: 'type', dice: roll })), roll);
  assert.deepEqual(outcome(round), { first: 8, of: 8, stamp: false, ready: true });
});

test('a sum that went wrong comes back once at the end, three at most', () => {
  const roll = dice(9);
  const one = play(startRound('plus-20', { way: 'pick', dice: roll }), roll, (n) => (n === 2 ? 2 : 0));
  assert.equal(one.asked.length, 9);
  assert.equal(one.asked[8], one.asked[2]);
  assert.equal(outcome(one.round).first, 7);
  assert.deepEqual(one.round.kept, { 'plus-20': [one.asked[2]] });
  const all = play(startRound('times-all', { way: 'type', dice: roll }), roll, () => 1);
  assert.equal(all.asked.length, LETTERS + MOST_BACK);
  assert.equal(outcome(all.round).first, 0);
});

test('what went wrong before is asked again, and goes when it is right at once', () => {
  const roll = dice(3);
  const kept = ['times 7 8', 'times 6 7', 'times 9 6', 'times 4 8'];
  const { round, asked } = play(startRound('times-all', { way: 'type', dice: roll, kept: { 'times-all': kept } }), roll);
  for (const key of kept.slice(0, 3)) assert.ok(asked.includes(key));
  assert.ok(round.kept['times-all'].every((key) => key === 'times 4 8'));
  let long = startRound('times-all', { way: 'type', dice: roll, kept: { 'times-all': Array.from({ length: MOST_KEPT }, (_, i) => `times ${i + 1} 3`) } });
  long = answer(long, -1, roll).round;
  assert.equal(long.kept['times-all'].length, MOST_KEPT);
});
