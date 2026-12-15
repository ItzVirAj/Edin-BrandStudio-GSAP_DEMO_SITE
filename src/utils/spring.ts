/**
 * Semi-implicit Euler spring with 1/240s substeps and 64ms dt clamp.
 */
export class Spring {
  x: number;
  v: number;
  t: number;
  k: number;
  c: number;

  constructor(x = 0, k = 120, c = 22) {
    this.x = x;
    this.v = 0;
    this.t = x;
    this.k = k;
    this.c = c;
  }

  step(dt: number): number {
    const clampedDt = Math.min(dt, 0.064);
    const n = Math.ceil(clampedDt / (1 / 240));
    const h = clampedDt / n;
    for (let i = 0; i < n; i++) {
      this.v += (-this.k * (this.x - this.t) - this.c * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
