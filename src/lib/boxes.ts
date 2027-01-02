// Boxes on a tray, for the labs of "Seeing more than a label". A box is [left, top, right, bottom]. Same rules as in
// scripts/see_cases.py.
export type Box = [number, number, number, number];
/** a found box: the four sides, how sure, which digit */
export type Found = [number, number, number, number, number, number];
export type Tray = { px: string[]; true: number[][]; raw: Found[] };
export const area = (b: readonly number[]) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
export const common = (a: readonly number[], b: readonly number[]) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
export const iou = (a: readonly number[], b: readonly number[]) => { const i = common(a, b), u = area(a) + area(b) - i; return u > 0 ? i / u : 0; };
/** the surest box stays, and everything that overlaps it by more than the limit goes; returns who stays and who was thrown out by whom */
export function oneEach(F: Found[], limit: number) {
  const left = F.map((_, i) => i).sort((a, b) => F[b][4] - F[a][4]), keep: number[] = [], by = new Map<number, number>();
  while (left.length) { const i = left.shift()!; keep.push(i); for (let j = left.length - 1; j >= 0; j--) if (iou(F[i], F[left[j]]) > limit) { by.set(left[j], i); left.splice(j, 1); } }
  return { keep, by };
}
