// Two half credits equal one full move. A hint changes credit only if the answer is correct.
export function progressCredit(correct: boolean, helped: boolean): 0 | 0.5 | 1 {
  if (!correct) return 0;
  return helped ? 0.5 : 1;
}
