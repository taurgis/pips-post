/**
 * @file The types that the parts of the game agree on. This file leads: whoever needs another shape
 * changes it here first, in a commit of its own, and then the code that uses it.
 */

/** @typedef {import('./core/steps.js').Sum} Sum */
/** @typedef {import('./core/steps.js').Step} Step */
/** @typedef {import('./core/round.js').Way} Way */
/** @typedef {import('./core/round.js').Letter} Letter */
/** @typedef {import('./core/round.js').Round} Round */
/** @typedef {import('./core/picture.js').Things | import('./core/picture.js').Line} Picture */
/** @typedef {'prompt'|'ios'|'browser'|'installed'} InstallWay how the game can be put on the device */

/** How many rounds in a row are asked for. @typedef {1|3|5} InARow */

/**
 * What the end card says. `turn` of `turns`: which round of the row was done. Before the last, `first` of `of`
 * is of that round; at the last it is of the whole row.
 * @typedef {{ first: number, of: number, stamp: boolean, ready: boolean, turn: number, turns: number }} Outcome
 */

/**
 * The part of the screen that no button covers, in CSS pixels. With `whole` it ends above a card that lies over
 * the street: every roof then stays inside it too, and the view glides there and back.
 * @typedef {{ left: number, top: number, right: number, bottom: number, whole?: boolean }} Room
 */

/**
 * The street in 3D: `createStreet(engine)` in render/scene/StreetScene.js. It knows no rules.
 * @typedef {Object} Street
 * @property {(area: 'village'|'town'|'city') => void} setArea the look of the street, set before its sum is asked
 * @property {(areas: ('village'|'town'|'city')[]) => void} prepare makes a street of each ahead, a piece at a time, so that going there does not hitch
 * @property {(numbers: number[] | null) => void} next the next houses slide in; null: one house with a `?`
 * @property {() => void} home the start screen: one house with a `?`, Pip before it with his letter
 * @property {(text: string) => void} type what is typed, on the one house; '' gives the `?` back
 * @property {(place: number, onDone: () => void) => void} bring Pip brings the letter to that house
 * @property {(place: number, right: boolean) => void} poke a house is picked: the right one cheers in one of its
 *   village's ways, a wrong one thinks "hmm" and says no
 * @property {(x: number, y: number, onPosted: () => void) => 'pip'|'box'|'house'|null} greet a finger on the start screen: Pip, the letter box or the house answers
 * @property {(x: number, y: number) => 'pip'|'box'|'house'|null} under what is at a point of the start screen
 * @property {() => void} shake a mistake: Pip shakes his head
 * @property {(tired: boolean) => void} cheer the end of a round: the last letter is gone, and Pip cheers unless he is tired
 * @property {() => void} hurry what moves goes by quicker, until it is done
 * @property {(x: number, y: number) => number} houseAt which house is at a point of the screen: 0, 1, 2, or -1.
 *   Only the house itself with a finger's room round it; not the sky, the ground or Pip
 * @property {(x: number, y: number) => boolean} pet a finger on Pip in a round: he answers it, and it is no
 *   answer to the sum
 * @property {(room: Room) => void} fit keeps the houses inside this part of the screen
 * @property {(calm: boolean) => void} setCalm less motion: nothing slides
 * @property {(dt: number) => void} update dt in seconds
 * @property {boolean} moving houses slide or Pip is on his way
 * @property {boolean} busy something needs every frame
 * @property {() => void} dispose gives everything back to the graphics chip
 */

/**
 * The buttons and the card of a round: `createPlayUi(root, callbacks)` in ui/play/index.js.
 * @typedef {Object} PlayUi
 * @property {(letter: Letter, dots: Dots) => void} ask shows the next sum
 * @property {(text: string) => void} type what is typed so far
 * @property {(place: number, sum: Sum) => void} right that answer was right
 * @property {(place: number, sum: Sum, told: boolean, dots: Dots) => void} wrong it was not: the picture and the tip
 * @property {(sum: Sum) => void} help the picture and the tip, asked for
 * @property {(outcome: Outcome, way: Way, next: string | null, rest: 'limit'|'break'|null) => void} end the card at the end of a round; `next`: the step to offer, `rest`: what follows the round
 * @property {(muted: boolean) => void} setMuted what the sound button shows
 * @property {() => void} voice asks the reader again whether the button that reads aloud belongs on the card
 * @property {(step: string) => void} setStep the name of the step, above
 * @property {() => void} show makes the round screen visible
 * @property {() => void} hide hides the round screen
 * @property {() => Room} room what the buttons leave for the street
 * @property {() => boolean} settling whether new answers still wait before a finger counts
 */

/** How far the round is, and which round of the row it is. @typedef {{ at: number, of: number, turn: number, turns: number }} Dots */

/**
 * @typedef {Object} PlayCallbacks
 * @property {(value: number, place: number) => void} onAnswer one of the three
 * @property {(key: string) => void} onKey of the pad: '0' to '9', 'wipe', 'ok'
 * @property {() => void} onHelp the `?` on the card
 * @property {() => void} onSound the sound button: on becomes off, and off on
 * @property {() => void} onFurther the next round of the row
 * @property {() => void} onAgain the same step once more
 * @property {() => void} onNext the next step
 * @property {() => void} onOtherWay the same step, typed instead of picked, or the other way round
 * @property {() => void} onChoose opens the screen to choose a step
 * @property {() => void} onHome goes back to the start screen
 * @property {(granted: () => void) => void} onMoreTime the sum for a grown-up; `granted` runs with the time added
 * @property {{ canSpeak(): boolean, speak(text: string): void, stop(): void }} reader the voice of the device
 */

export {};
