export type Turn = {
  ask: string;
  facts: [string, string];
  sample: string;
  tones?: [gentle: string, firm: string];
};
export type Situation = {
  lesson: string;
  toneLesson?: string;
  role?: string;
  name: string;
  level: 1 | 2 | 3;
  turns: [Turn, Turn] | [Turn, Turn, Turn];
};
export const toneNames = ["委婉", "平常", "严厉"] as const;
export const toneTips = [
  "初次沟通或争取合作时，先试探对方的接受程度。",
  "日常汇报或协商时，直接说清立场与条件。",
  "底线受到挑战时，明确限制和后果，保持冷静。",
];
export function versions(t: Turn) {
  return t.tones ? [t.tones[0], t.sample, t.tones[1]] : [t.sample];
}
