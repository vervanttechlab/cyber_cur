// How a day number is shown. The last block is one Institutional Assessment for Days 11-15: day 11 in the code, "11–15" on the screen.
export const dayNo = (day: number): string => (day === 11 ? '11–15' : String(day));
/** The folder with the day's files on both hosts. */
export const dayFolder = (day: number): string => (day === 11 ? 'assessment' : `day${day}`);
/** The day in a file name: 2, 02 (pad 2) or 11-15. */
export const dayFile = (day: number, pad = 1): string => (day === 11 ? '11-15' : String(day).padStart(pad, '0'));
