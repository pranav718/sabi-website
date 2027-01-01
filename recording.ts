import recording from "./recording.json";

const { revision, windowMinutes, earlier, reference, repeated, slow } = recording;
const baseline = { revision, windowMinutes, reference };

export const requests = [...earlier, reference, repeated, slow];
export const repeatedSample = { ...baseline, checkout: repeated, samples: 8 };
export const slowSample = { ...baseline, checkout: slow, samples: 9 };
export type Sample = typeof repeatedSample | typeof slowSample;
