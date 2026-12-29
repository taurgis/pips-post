/**
 * @file `npm run pictures`: writes pictures.html with the counting picture and the tip of every step,
 * two of each, to look at. `npm run pictures -- nl` for another language.
 */
import { writeFileSync } from 'node:fs';
import { hint } from '../src/core/hint.js';
import { picture } from '../src/core/picture.js';
import { STEPS } from '../src/core/steps.js';
import { setLocale, t } from '../src/i18n/index.js';
import { stepName, sumText } from '../src/i18n/sums.js';
import { drawPicture } from '../src/ui/play/picture.js';

const FILE = 'pictures.html';
let seed = 5;
const dice = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const cell = (sum) => {
  const { key, vars } = hint(sum);
  return `<figure>${drawPicture(picture(sum))}<figcaption><b>${sumText(sum)} ?</b><br>${t(`sums.${key}`, vars)}</figcaption></figure>`;
};

setLocale(process.argv[2] ?? 'en');
const steps = STEPS.map((step) => `<section><h2>${stepName(step.id)} <small>${step.id}</small></h2>${cell(step.sum(dice))}${cell(step.sum(dice))}</section>`);
writeFileSync(FILE, `<!DOCTYPE html><meta charset="utf-8"><title>Pictures</title><style>
body { font: 16px system-ui; background: #fffaf0; color: #173f45; display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 12px; margin: 16px }
section { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; border: 2px solid; border-radius: 14px; padding: 10px }
h2 { grid-column: 1 / -1; font-size: 18px; margin: 0 } small { opacity: .7 } figure { margin: 0 } svg { width: 100%; height: 150px }
</style>${steps.join('')}`);
console.log(`Written: ${FILE}. Open it in a browser.`);
