/** The last sums of a step: right at once ('1') or not ('0'), the newest last. Never shown as a number. */
export const MOST_RECENT = 16;
/** Fewer say too little. */
const ENOUGH = 8;
/** As `outcome().ready` in round.js: seven of eight. */
const WELL = 7 / 8;

export const addRecent = (recent = '', atOnce) => `${recent}${atOnce ? 1 : 0}`.slice(-MOST_RECENT);

export const goesWell = (recent = '') => recent.length >= ENOUGH && recent.split('1').length - 1 >= recent.length * WELL;
