import {
  COMPUTER,
  Device,
  Frame,
  INSTALLATIONS,
  PHONE,
  Point,
  SceneName,
  SceneState,
  isPhone,
  popupTarget,
} from '../help.model';

export const DRAWER_HEIGHT = { add: 104, lists: 92, qr: 158 };
const DRAWER_MAX_WIDTH = 220;

/** Where things are in the drawing of the app. */
export function getLayout(device: Device) {
  const [width, height] = isPhone(device) ? PHONE : COMPUTER;
  const drawerWidth = Math.min(width, DRAWER_MAX_WIDTH);
  const drawerX = (width - drawerWidth) / 2;
  return {
    width,
    height,
    drawerWidth,
    drawerX,
    addButton: [width - 24, height - 28] as Point,
    listsButton: [44, height - 13] as Point,
    nameField: [drawerX + 60, height - DRAWER_HEIGHT.add + 47] as Point,
    confirmButton: [drawerX + 34, height - DRAWER_HEIGHT.add + 82] as Point,
    shareButton: [
      drawerX + drawerWidth - 42,
      height - DRAWER_HEIGHT.lists + 42,
    ] as Point,
  };
}

const press = (change: Partial<SceneState>, ms: number): Frame[] => [
  { isDown: true, ms: 250 },
  { isDown: false, ...change, ms },
];

/** The frames of a scene, which starts over after the last one. */
export function getFrames(scene: SceneName, device: Device): Frame[] {
  const { width, height, ...at } = getLayout(device);
  const start: Frame = {
    pointer: [width / 2, height * 0.6],
    isDown: false,
    popup: 0,
    isInstalled: false,
    drawer: undefined,
    typed: '',
    isAdded: false,
    slide: 0,
    isBought: false,
    ms: 900,
  };

  switch (scene) {
    case 'install': {
      const installation = INSTALLATIONS[device];
      const targets = installation.popups.map(popupTarget);
      return [
        start,
        { pointer: installation.start.at, ms: 700 },
        ...press({ popup: 1 }, 900),
        ...targets.flatMap((pointer, i) => [
          { pointer, ms: 800 },
          ...(i < targets.length - 1
            ? press({ popup: i + 2 }, 900)
            : press({ isInstalled: true }, 2600)),
        ]),
      ];
    }
    case 'add':
      return [
        start,
        { pointer: at.addButton, ms: 700 },
        ...press({ drawer: 'add' }, 700),
        { pointer: at.nameField, ms: 600 },
        ...press({}, 200),
        ...['L', 'Ll', 'Lle', 'Llet'].map((typed) => ({ typed, ms: 220 })),
        { pointer: at.confirmButton, ms: 800 },
        ...press({ drawer: undefined, isAdded: true }, 2400),
      ];
    case 'buy': {
      const from: Point = [width * 0.48, 105];
      return [
        { ...start, pointer: from },
        { isDown: true, ms: 400 },
        { pointer: [width * 0.92, 105], slide: width * 0.44, ms: 900 },
        { isDown: false, slide: width, isBought: true, ms: 2400 },
      ];
    }
    case 'share':
      return [
        start,
        { pointer: at.listsButton, ms: 700 },
        ...press({ drawer: 'lists' }, 800),
        { pointer: at.shareButton, ms: 800 },
        ...press({ drawer: 'qr' }, 3000),
      ];
  }
}
