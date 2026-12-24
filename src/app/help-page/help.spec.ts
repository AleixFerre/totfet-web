import { Device, detectDevice, isPhone } from './help.model';
import { getFrames, getLayout } from './help-scene/scene-frames';

const detect = (userAgent: string, maxTouchPoints = 0) =>
  detectDevice({ userAgent, maxTouchPoints } as Navigator);

describe('help', () => {
  it('detects the device', () => {
    expect(detect('Mozilla/5.0 (Linux; Android 16; K)', 5)).toBe(Device.Android);
    expect(detect('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)', 5)).toBe(Device.iOS);
    expect(detect('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(Device.iOS);
    expect(detect('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe(Device.Mac);
    expect(detect('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10)).toBe(Device.Windows);
  });

  it.each(Object.values(Device))('keeps the pointer on the screen of %s', (device) => {
    const { width, height } = getLayout(device);
    expect(width < height).toBe(isPhone(device));
    for (const scene of ['install', 'add', 'buy', 'share'] as const) {
      for (const { pointer } of getFrames(scene, device)) {
        if (!pointer) continue;
        expect(pointer[0]).toBeGreaterThan(0);
        expect(pointer[0]).toBeLessThan(width);
        expect(pointer[1]).toBeGreaterThan(0);
        expect(pointer[1]).toBeLessThan(height);
      }
    }
  });
});
