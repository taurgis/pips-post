/** The last sums of a step: right at once ('1'), right at once with the `?` ('h') or not ('0'), the newest last. */
export const MOST_RECENT = 16;
/** So many of the newest say how it goes now; fewer say too little. */
const LAST = 8;
/** As `outcome().ready` in round.js: seven of eight. */
const WELL = 7 / 8;

/** @param {string | undefined} recent @param {boolean | 'help'} atOnce */
export const addRecent = (recent = '', atOnce) => `${recent}${atOnce === 'help' ? 'h' : atOnce ? 1 : 0}`.slice(-MOST_RECENT);

export function goesWell(recent = '') {
  // With help is not on their own: an 'h' counts for nothing here.
  const last = recent.slice(-LAST);
  return last.length === LAST && last.split('1').length - 1 >= LAST * WELL;
}

/** Whether one of the newest sums needed the `?`. */
export const withHelp = (recent = '') => recent.slice(-LAST).includes('h');
