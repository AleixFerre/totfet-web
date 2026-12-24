export enum Device {
  Android = 'Android',
  iOS = 'iOS',
  Windows = 'Windows',
  Mac = 'Mac',
}

export type SceneName = 'install' | 'add' | 'buy' | 'share';

export type Point = readonly [x: number, y: number];

/** What a scene shows at a given moment. */
export interface SceneState {
  pointer: Point;
  isDown: boolean;
  /** How many popups of the installation have been opened, the last one on top. */
  popup: number;
  isInstalled: boolean;
  drawer?: 'add' | 'lists' | 'qr';
  typed: string;
  isAdded: boolean;
  /** How far the product has been slid. */
  slide: number;
  isBought: boolean;
}

/** Only what changes from the previous frame, and how long it lasts in ms. */
export type Frame = Partial<SceneState> & { ms: number };

/** A menu with one highlighted option, or a dialog with a button. */
export interface Popup {
  kind: 'menu' | 'dialog';
  label: string;
  icon?: string;
  at: Point;
  size: Point;
}

export interface Installation {
  /** The button of the browser that starts it. */
  start: { icon: string; at: Point };
  popups: Popup[];
  /** For those who can't see the drawing. */
  description: string;
}

/** Size of the drawn screens. */
export const PHONE: Point = [180, 340];
export const COMPUTER: Point = [320, 210];

export const INSTALLATIONS: Record<Device, Installation> = {
  [Device.Android]: {
    start: { icon: 'more_vert', at: [168, 14] },
    popups: [
      {
        kind: 'menu',
        icon: 'download',
        label: 'Instal·la i crea una drecera',
        at: [30, 8],
        size: [144, 112],
      },
      { kind: 'dialog', label: 'Instal·la', at: [20, 118], size: [140, 90] },
    ],
    description:
      'Obre el menú del Chrome, tria "Instal·la i crea una drecera" i prem "Instal·la".',
  },
  [Device.iOS]: {
    start: { icon: 'more_horiz', at: [161, 323] },
    popups: [
      {
        kind: 'menu',
        icon: 'ios_share',
        label: 'Comparteix',
        at: [66, 196],
        size: [108, 112],
      },
      {
        kind: 'menu',
        icon: 'add_box',
        label: "Afegeix a la pantalla d'inici",
        at: [6, 170],
        size: [168, 164],
      },
      { kind: 'dialog', label: 'Afegeix', at: [6, 110], size: [168, 224] },
    ],
    description:
      'Obre el menú del Safari, prem "Comparteix", tria "Afegeix a la pantalla d\'inici" i prem "Afegeix".',
  },
  [Device.Windows]: {
    start: { icon: 'install_desktop', at: [284, 13] },
    popups: [
      { kind: 'dialog', label: 'Instal·la', at: [176, 28], size: [136, 88] },
    ],
    description:
      'Prem la icona d\'instal·lar de la barra d\'adreces del Chrome o de l\'Edge i després "Instal·la".',
  },
  [Device.Mac]: {
    start: { icon: 'ios_share', at: [304, 13] },
    popups: [
      {
        kind: 'menu',
        icon: 'dock_to_bottom',
        label: 'Afegeix al Dock',
        at: [196, 28],
        size: [118, 112],
      },
      { kind: 'dialog', label: 'Afegeix', at: [90, 50], size: [140, 90] },
    ],
    description:
      'Prem el botó de compartir del Safari, tria "Afegeix al Dock" i prem "Afegeix".',
  },
};

export function isPhone(device: Device): boolean {
  return device === Device.Android || device === Device.iOS;
}

export function detectDevice({ userAgent, maxTouchPoints } = navigator): Device {
  if (/android/i.test(userAgent)) return Device.Android;
  if (/iphone|ipad|ipod/i.test(userAgent)) return Device.iOS;
  // iPads say they are a Mac, but no Mac has a touch screen.
  if (/mac/i.test(userAgent)) return maxTouchPoints > 1 ? Device.iOS : Device.Mac;
  return Device.Windows;
}

/** Where to press in a popup. */
export function popupTarget({ kind, at, size }: Popup): Point {
  return kind === 'menu'
    ? [at[0] + size[0] / 2, at[1] + 56]
    : [at[0] + size[0] / 2, at[1] + 70];
}
