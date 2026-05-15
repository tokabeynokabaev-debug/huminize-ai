// Simple word-level LCS diff for comparison highlighting.
export type DiffPart = { type: "same" | "add" | "del"; text: string };

export function diffWords(a: string, b: string): { left: DiffPart[]; right: DiffPart[] } {
  const aw = a.split(/(\s+)/);
  const bw = b.split(/(\s+)/);
  const n = aw.length, m = bw.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = aw[i] === bw[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const left: DiffPart[] = [];
  const right: DiffPart[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (aw[i] === bw[j]) {
      left.push({ type: "same", text: aw[i] });
      right.push({ type: "same", text: bw[j] });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      left.push({ type: "del", text: aw[i] });
      i++;
    } else {
      right.push({ type: "add", text: bw[j] });
      j++;
    }
  }
  while (i < n) { left.push({ type: "del", text: aw[i++] }); }
  while (j < m) { right.push({ type: "add", text: bw[j++] }); }
  return { left, right };
}
