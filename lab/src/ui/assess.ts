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
export function postText(b: Batch, team = false): string {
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
    ...(team ? ['• This is a TEAM PROJECT. Share the 7 tasks with your team: one member submits each task for the whole team.',
      '• Each member must submit at least one task. The team result counts for you only after that.',
      '• Your files are different from your teammates\' files, so do your own task in your own lab.',
      ...(pt ? ['• The Post-Test is still individual.'] : [])] : ['• Work alone. Your files are different from your classmates\' files.']),
    `• ${team ? 'Press Submit when your task is finished.' : 'Press Submit in every task.'} You can stop and continue later.`, '',
    'Sign in with the same email you use in the lab. If something does not work, send your trainer a message. Good luck!',
  ].join('\n');
}

/** Day 10 as the lab server reports it from the Post-Test Sheet. null = the Sheet is not linked, so the lab cannot tell. */
export interface ExamInfo { state: 'CLOSED' | 'OPEN' | 'PROGRESS' | 'SUBMITTED' | 'ERROR'; at?: number; submitted?: number; progress?: number; error?: string }
export type ExamState = 'LOCKED' | 'SOON' | 'OPEN' | 'PROGRESS' | 'SUBMITTED';
/** What the trainee sees. An exam that was started or submitted stays so, even when the batch is locked or the exam is closed. */
export function examState(active: boolean, url: string, x: ExamInfo | null): ExamState {
  if (x?.state === 'SUBMITTED' || (x?.state === 'PROGRESS' && url)) return x.state;
  if (!active) return 'LOCKED';
  return !url || x?.state === 'CLOSED' ? 'SOON' : 'OPEN';
}
