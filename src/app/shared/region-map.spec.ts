import { spreadPoints } from './region-map';

describe('spreadPoints', () => {
  const gapBetween = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

  it('leaves points alone that are already apart', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 100, y: 0 }
    ];
    expect(spreadPoints(points, 30)).toEqual(points);
  });

  it('nudges crowded points apart, including ones in the same place', () => {
    const out = spreadPoints(
      [
        { x: 50, y: 50 },
        { x: 50, y: 50 },
        { x: 60, y: 50 }
      ],
      30
    );
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) expect(gapBetween(out[a], out[b])).toBeGreaterThan(27);
    for (const p of out) expect(gapBetween(p, { x: 53, y: 50 })).toBeLessThan(45);
  });
});
