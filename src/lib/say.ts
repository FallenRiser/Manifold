// Numbers as a page writes them. Plain functions, so that server pages can call them too.
export const big = (n: number) => n.toLocaleString("en-US");
export const share = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;
