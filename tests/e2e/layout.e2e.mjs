/** Nothing falls off the screen or lies over something else: the widest sums, the pictures, the start screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../../src/core/steps.js';
import { key, PHONE, serveGame, shot, SIDEWAYS, SMALL, still, TABLET } from './game.mjs';

const open = serveGame();

test('everything of the widest sum is on the screen, at four sizes', async () => {
  for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
    for (const hash of ['rest', 'minus-1000/type']) {
      const { page } = await open(size, hash);
      await page.tap(key('help'));
      await shot(page, `${name}-${hash.replace('/', '-')}`);
      const out = await page.evaluate(() => [...document.querySelectorAll('.play button, .play-line, .play-line span, .play-tip, .play-drawing svg, .play-step')]
        .filter((node) => node.getClientRects().length)
        .map((node) => ({ name: node.className?.baseVal ?? node.className, box: node.getBoundingClientRect() }))
        .filter(({ box }) => box.left < -1 || box.top < -1 || box.right > window.innerWidth + 1 || box.bottom > window.innerHeight + 1)
        .map(({ name: what }) => what));
      assert.deepEqual(out, [], `${name} ${hash}`);
      await page.close();
    }
  }
});

test('a finger reaches every button of a round, at four sizes and with either hand', async () => {
  for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
    const { page } = await open(size, 'plus-10', { voice: 'nl-BE' });
    await still(page);
    await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ muted: false, soundChosen: true }));
    for (const leftHanded of [false, true]) {
      await page.evaluate((left) => /** @type {any} */ (window).__pip.state.change({ leftHanded: left }), leftHanded);
      await still(page);
      // What a finger in the middle of a button would touch is that button.
      const covered = await page.evaluate(() => [...document.querySelectorAll('.play button')]
        .filter((button) => button.getClientRects().length)
        .filter((button) => {
          const { x, y, width, height } = button.getBoundingClientRect();
          return !button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        })
        .map((button) => button.getAttribute('data-key')));
      assert.deepEqual(covered, [], `${name}${leftHanded ? ', left-handed' : ''}`);
    }
    await page.close();
  }
});

test('the end card with all it can say is on the screen, at four sizes', async () => {
  for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
    const { page } = await open(size, 'times-3/type');
    await page.evaluate(() => {
      const { game, street } = /** @type {any} */ (window).__pip;
      const { bring } = street;
      // Pip is there at once: this test is about the card.
      street.bring = (_, done) => done();
      for (let at = 0; at < 8; at += 1) for (const digit of [...String(game.now().round.letters[at].sum.answer), 'ok']) game.key(digit);
      street.bring = bring;
    });
    await page.waitForSelector(key('next-step'), { state: 'visible' });
    // A picture of the cheer.
    await page.waitForTimeout(400);
    await shot(page, `${name}-end`);
    const { top, bottom, wide, clear } = await page.evaluate(() => {
      const card = document.querySelector('.play-end');
      const box = card.getBoundingClientRect();
      const sound = document.querySelector('.play-sound').getBoundingClientRect();
      // Under the sound button, or beside it.
      const free = box.left >= sound.right || box.right <= sound.left || box.top >= sound.bottom;
      return { top: box.top, bottom: window.innerHeight - box.bottom, wide: card.scrollWidth - card.clientWidth, clear: free };
    });
    assert.ok(top >= 0 && bottom >= 0 && wide <= 0, `${name}: ${top} ${bottom} ${wide}`);
    assert.ok(clear, `${name}: the card lies over the sound button`);
    await page.close();
  }
});

/** The sum of a step that takes the most room, out of many. @param {typeof STEPS[number]} step */
function widest(step) {
  let seed = 11;
  const dice = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const room = ({ a, b, answer, whole, left }) => `${a}${b}${answer}${whole ?? ''}${left ?? ''}`.length;
  return Array.from({ length: 1500 }, () => step.sum(dice)).reduce((most, sum) => (room(sum) > room(most) ? sum : most));
}

test('the widest sum of every step keeps clear of the sides and the buttons, 320 to 430 wide, with and without the voice', async () => {
  const sums = STEPS.map((step) => ({ id: step.id, sum: widest(step) }));
  const sizes = [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932]];
  for (const [width, height, voice] of sizes.flatMap(([w, h]) => [[w, h, ''], [w, h, 'nl-BE']])) {
    const { page, problems } = await open({ width, height }, 'plus-10', { voice: String(voice) });
    await still(page);
    await page.evaluate(() => document.fonts.ready);
    // The button that reads aloud is there with the sound on.
    if (voice) {
      await page.tap('.play [data-key="sound"]');
      await page.waitForSelector(key('read-aloud'));
    }
    const wrong = await page.evaluate((list) => {
      const { play } = /** @type {any} */ (window).__pip;
      const box = (name) => document.querySelector(name).getBoundingClientRect();
      const out = [];
      for (const { id, sum } of list) {
        play.ask({ sum, options: [sum.answer, sum.answer + 1, sum.answer + 2] }, { at: 0, of: 8 });
        // With three answers, and with the whole answer typed in the box.
        for (const typed of ['', String(sum.answer)]) {
          if (typed) play.type(typed);
          const [card, line, question, answer, help, read] = ['.play-sum', '.play-line', '.play-question', '.play-answer', '.play-help', '.play-read'].map(box);
          // What stands behind the open place ends the line.
          const end = document.querySelector('.play-after:not([hidden])')?.getBoundingClientRect() ?? answer;
          if (card.left < 11.5 || window.innerWidth - card.right < 11.5) out.push(`${id} ${typed}: card ${card.left} ${window.innerWidth - card.right}`);
          if (question.left - card.left < 7.5 || card.right - end.right < 7.5) out.push(`${id} ${typed}: over the edge of the card`);
          if (document.querySelector('.play-sum').classList.contains('is-under')) {
            // Both buttons under the sum, clear of it and of the dots.
            const dots = [...document.querySelectorAll('.play-dots i')].map((dot) => dot.getBoundingClientRect());
            if (Math.min(help.top, read.top) < line.bottom - 1) out.push(`${id} ${typed}: a button on the sum`);
            if (dots.some((dot) => dot.left < read.right + 2 || dot.right > help.left - 2)) out.push(`${id} ${typed}: a button on the dots`);
          } else {
            if (help.left - end.right < 5.5) out.push(`${id} ${typed}: ${help.left - end.right}px before the question button`);
            if (read.width && question.left - read.right < 5.5) out.push(`${id} ${typed}: ${question.left - read.right}px after the voice's button`);
          }
          if (line.height > parseFloat(getComputedStyle(document.querySelector('.play-line')).fontSize) * 1.6) out.push(`${id}: two lines`);
        }
        // With the picture open the question button is gone: the sum stands in the middle.
        play.ask({ sum, options: [sum.answer, sum.answer + 1, sum.answer + 2] }, { at: 0, of: 8 });
        play.help(sum);
        const [card, question, answer] = ['.play-sum', '.play-question', '.play-answer'].map(box);
        const end = document.querySelector('.play-after:not([hidden])')?.getBoundingClientRect() ?? answer;
        const off = (question.left + end.right - card.left - card.right) / 2;
        if (Math.abs(off) > 2) out.push(`${id}: ${off}px off the middle with the picture open`);
        if (question.left - card.left < 7.5) out.push(`${id}: ${question.left - card.left}px at the side with the picture open`);
      }
      return out;
    }, sums);
    assert.deepEqual(wrong, [], `${width} wide${voice ? ', with the voice' : ''}`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('on a low phone the help stays under the buttons of the bar, for every step', async () => {
  const sums = STEPS.map((step) => ({ id: step.id, sum: widest(step) }));
  // A small iPhone with the bars of its browser, and the narrowest one. The sound is on, so the sum card is highest.
  for (const [width, height] of [[375, 553], [320, 460]]) {
    const { page, problems } = await open({ width, height }, 'plus-10/type', { voice: 'nl-BE' });
    await still(page);
    await page.evaluate(() => document.fonts.ready);
    await page.tap('.play [data-key="sound"]');
    await page.waitForSelector(key('read-aloud'));
    const wrong = await page.evaluate((list) => {
      const { play } = /** @type {any} */ (window).__pip;
      const box = (name) => document.querySelector(name).getBoundingClientRect();
      const out = [];
      for (const turns of [1, 5]) {
        for (const way of ['pick', 'type']) {
          for (const { id, sum } of list) {
            const options = way === 'pick' ? [sum.answer, sum.answer + 1, sum.answer + 2] : null;
            play.ask({ sum, options }, { at: 0, of: 8, turn: 1, turns });
            play.help(sum);
            const [picture, drawing, tip] = ['.play-picture', '.play-drawing svg', '.play-tip'].map(box);
            const bar = Math.max(...['.play-home', '.play-step', '.play-sound'].map((name) => box(name).bottom));
            const which = `${id} ${way} ${turns}`;
            if (picture.top < bar) out.push(`${which}: ${Math.round(bar - picture.top)}px over the bar`);
            if (tip.bottom > picture.bottom || drawing.top < picture.top) out.push(`${which}: falls out of its card`);
            if (drawing.height < 60) out.push(`${which}: a drawing of ${Math.round(drawing.height)}px`);
          }
        }
      }
      return out;
    }, sums);
    assert.deepEqual(wrong, [], `${width}x${height}`);
    await shot(page, `low-${width}-help`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('sharing a tip over its lines never gives it a line more', async () => {
  // 9 + 7 has a tip that fills one line to a fraction of a pixel on a phone on its side.
  const sums = [...STEPS.map((step) => ({ id: step.id, sum: widest(step) })), { id: '9 + 7', sum: { op: 'plus', a: 9, b: 7, answer: 16 } }];
  for (const size of [PHONE, SIDEWAYS, TABLET]) {
    const { page, problems } = await open(size, 'plus-20');
    await still(page);
    await page.evaluate(() => document.fonts.ready);
    const wrong = await page.evaluate((list) => {
      const { play } = /** @type {any} */ (window).__pip;
      const out = [];
      for (const { id, sum } of list) {
        play.ask({ sum, options: [sum.answer, sum.answer + 1, sum.answer + 2] }, { at: 0, of: 8 });
        play.help(sum);
        const tip = /** @type {HTMLElement} */ (document.querySelector('.play-tip'));
        const shared = tip.offsetHeight;
        tip.style.maxWidth = '';
        if (shared > tip.offsetHeight) out.push(`${id}: ${shared}px instead of ${tip.offsetHeight}px`);
      }
      return out;
    }, sums);
    assert.deepEqual(wrong, [], `${size.width}x${size.height}`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('no dot of a picture is smaller than 9 px, and no label of a number line touches another', async () => {
  const counted = [{ op: 'times', a: 9, b: 2, answer: 18 }, { op: 'divide', a: 80, b: 10, answer: 8 }];
  const lines = [{ op: 'minus', a: 84, b: 62, answer: 22 }, { op: 'plus', a: 47, b: 28, answer: 75 }, { op: 'minus', a: 100, b: 98, answer: 2 }];
  for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS })) {
    const { page } = await open(size, 'plus-10');
    await still(page);
    for (const sum of [...counted, ...lines]) {
      const { dots, gaps } = await page.evaluate((asked) => {
        const { play } = /** @type {any} */ (window).__pip;
        play.ask({ sum: asked, options: [asked.answer, asked.answer + 1, asked.answer + 2] }, { at: 0, of: 8 });
        play.help(asked);
        const all = (what) => [...document.querySelectorAll(`.play-drawing ${what}`)].map((node) => node.getBoundingClientRect());
        const words = all('text');
        const apart = (a, b) => Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);
        // A dot with a middle has two circles; the outer one has the ring.
        return { dots: all('circle[stroke]').map((dot) => dot.width), gaps: words.flatMap((a, i) => words.slice(i + 1).map((b) => apart(a, b))) };
      }, sum);
      const label = `${name} ${sum.a} ${sum.op} ${sum.b}`;
      if (counted.includes(sum)) assert.ok(Math.min(...dots) >= 9, `${label}: a dot of ${Math.min(...dots)}px`);
      else assert.ok(Math.min(...gaps) >= 6, `${label}: labels ${Math.min(...gaps)}px apart`);
    }
    await page.close();
  }
});

const SIX = { ...{ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET }, upright: { width: 768, height: 1024 }, tall: { width: 390, height: 844 } };

test('the start screen: top row, name, Play and the bar of a new version never lie over each other', async () => {
  for (const [name, size] of Object.entries(SIX)) {
    const { page } = await open(size);
    await still(page);
    await page.evaluate(() => document.fonts.ready);
    for (const bar of [false, true]) {
      if (bar) {
        await page.evaluate(() => {
          const { home, screens } = /** @type {any} */ (window).__pip;
          home.updateReady(() => {});
          screens.fit();
        });
      }
      await shot(page, `${name}-start${bar ? '-update' : ''}`);
      const wrong = await page.evaluate(() => {
        const parts = [...document.querySelectorAll('.home-top button, .home-title, .home-play, .home-place, .home .update-banner')]
          .map((node) => ({ name: node.getAttribute('data-key') ?? node.classList[0], box: node.getBoundingClientRect() }))
          // A name that is only read takes no room.
          .filter(({ box }) => box.width > 1);
        const apart = (a, b) => Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);
        /** The least room two parts need. */
        const least = (a, b) => {
          const pair = [a, b].join(' ');
          if (pair.includes('home-title') && pair.includes('play')) return 12;
          return pair.includes('home-title') || [a, b].every((n) => ['language', 'sound', 'settings'].includes(n)) ? 8 : 0;
        };
        return parts.flatMap((a, i) => parts.slice(i + 1)
          .filter((b) => apart(a.box, b.box) < least(a.name, b.name) - 0.5)
          .map((b) => `${a.name} and ${b.name}: ${apart(a.box, b.box)}`));
      });
      assert.deepEqual(wrong, [], `${name}${bar ? ' with a new version' : ''}`);
      // The name is on the screen, except on the narrowest phone with the bar: there it would lie over the house.
      const seen = await page.evaluate(() => document.querySelector('.home-title').getBoundingClientRect().width > 1);
      assert.equal(seen, !(bar && size.width <= 350), `${name}: the name`);
    }
    await page.close();
  }
});

test('Choose keeps its title, close button and ways in sight, and says that there is more', async () => {
  for (const [name, size] of Object.entries({ phone: PHONE, sideways: SIDEWAYS })) {
    const { page } = await open(size);
    await still(page);
    await page.tap(key('home-choose'));
    await page.waitForSelector('.choose[data-more]');
    const out = await page.evaluate(async () => {
      const card = document.querySelector('.choose');
      card.scrollTop = card.scrollHeight;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const frame = card.getBoundingClientRect();
      return {
        more: card.hasAttribute('data-more'),
        gone: ['h2', '.modal-close', '.choose-ways'].filter((what) => {
          const box = card.querySelector(what).getBoundingClientRect();
          return box.top < frame.top - 1 || box.bottom > frame.bottom + 1;
        }),
      };
    });
    await shot(page, `${name}-choose-end`);
    assert.deepEqual(out, { more: false, gone: [] }, name);
    await page.close();
  }
});
