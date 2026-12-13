// Day 10 (Post-Test) and Day 11-15 (Institutional Assessment): active or locked per batch, their links, and the post the trainer shares.
import web from '../../electron/web.json';
import type { Batch } from './batch';

export const ASSESS_DAY = 11;
const SITE = web.url;
export const assessLink = (b: Batch) => `${SITE}?batch=${b.id}#/day/${ASSESS_DAY}`;
/** '' = this batch has no post-test server yet. */
export const postTestLink = (b: Batch) => (b.posttest ? `${SITE}posttest/?batch=${b.id}` : '');
/** Active? The Sheet's answer (the trainer's button) wins; before that, the batch's own default. */
export const isActive = (b: Batch, fromSheet: boolean | null) => fromSheet ?? b.assessment ?? false;

/** The ready-to-post message for the class group chat. */
export function postText(b: Batch): string {
  const pt = postTestLink(b);
  return [
    `📢 ${b.name} · Cyber Threat Monitoring Level I`, '',
    `Good day! ${pt ? 'Your Post-Test and Institutional Assessment are' : 'Your Institutional Assessment is'} now open.`, '',
    ...(pt ? ['📝 DAY 10 · POST-TEST', pt,
      '• 50 questions, 75 minutes, one attempt only. Passing score: 38 out of 50.',
      '• Use a laptop or desktop with Chrome or Edge, and only one monitor.',
      '• Your camera must stay on. It takes a photo from time to time, and only your trainer can see the photos.',
      '• Do not open a new tab, copy, paste or take a screenshot. Each one takes 5 minutes off your time.', ''] : []),
    '💻 DAY 11–15 · INSTITUTIONAL ASSESSMENT', assessLink(b),
    '• 7 guided tasks in the CTM Virtual Lab. Read the lesson first.',
    '• Work alone. Your files are different from your classmates\' files.',
    '• Press Submit in every task. You can stop and continue later.', '',
    'Sign in with the same email you use in the lab. If something does not work, send your trainer a message. Good luck!',
  ].join('\n');
}
