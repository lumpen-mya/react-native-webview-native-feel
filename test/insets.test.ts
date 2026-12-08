import { describe, expect, it } from 'vitest';
import { insetsWithin } from '../src/insets';

const safe = { top: 47, bottom: 34, left: 0, right: 0 };
const win = { width: 390, height: 844 };

describe('insetsWithin', () => {
  it('full screen gets all insets', () => {
    expect(insetsWithin(safe, win, { x: 0, y: 0, width: 390, height: 844 })).toEqual(safe);
  });
  it('below a native header gets no top inset', () => {
    expect(insetsWithin(safe, win, { x: 0, y: 103, width: 390, height: 741 })).toMatchObject({ top: 0, bottom: 34 });
  });
  it('above a tab bar gets no bottom inset', () => {
    expect(insetsWithin(safe, win, { x: 0, y: 0, width: 390, height: 761 })).toMatchObject({ top: 47, bottom: 0 });
  });
  it('partial overlap', () => {
    expect(insetsWithin(safe, win, { x: 0, y: 20, width: 390, height: 814 })).toMatchObject({ top: 27, bottom: 24 });
  });
});
