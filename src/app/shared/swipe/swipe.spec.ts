import { describe, expect, it } from 'vitest';
import { getAxis, isSwipe } from './swipe';

describe('getAxis', () => {
  it('waits until the pointer has clearly moved', () => {
    expect(getAxis(5, -5)).toBeUndefined();
  });

  it('tells a slide from a scroll, in every direction', () => {
    expect(getAxis(20, 5)).toBe('horizontal');
    expect(getAxis(-20, 5)).toBe('horizontal');
    expect(getAxis(5, 20)).toBe('vertical');
    expect(getAxis(5, -20)).toBe('vertical');
  });

  it('leaves an exact diagonal to the scroll', () => {
    expect(getAxis(20, 20)).toBe('vertical');
  });
});

describe('isSwipe', () => {
  it.each([1, -1])('needs enough distance when slow (direction %i)', (side) => {
    expect(isSwipe(side * 100, 0, 300)).toBe(false);
    expect(isSwipe(side * 120, 0, 300)).toBe(true);
  });

  it('does not ask for more distance on very wide cards', () => {
    expect(isSwipe(160, 0, 800)).toBe(true);
  });

  it.each([1, -1])('accepts a short flick (direction %i)', (side) => {
    expect(isSwipe(side * 40, side * 0.8, 300)).toBe(true);
  });

  it('ignores a flick that hardly moved', () => {
    expect(isSwipe(15, 2, 300)).toBe(false);
  });

  it('is cancelled by flicking back', () => {
    expect(isSwipe(200, -0.8, 300)).toBe(false);
  });
});
