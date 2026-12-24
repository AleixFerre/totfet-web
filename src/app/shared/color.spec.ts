import { textColorOn } from './color';

describe('textColorOn', () => {
  it('contrasts with the color', () => {
    const dark = 'var(--p-surface-900)';
    const light = 'var(--p-surface-0)';
    expect(['#ffffff', '#4ade80', '#fef08a'].map(textColorOn)).toEqual([dark, dark, dark]);
    expect(['#000000', '#1e3a8a', '#7f1d1d'].map(textColorOn)).toEqual([light, light, light]);
  });
});
