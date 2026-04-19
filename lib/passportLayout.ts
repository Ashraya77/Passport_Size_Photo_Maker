const DPI = 300;
const MM_TO_PX = DPI / 25.4;

export const PASSPORT_LAYOUT = {
  dpi: DPI,
  paper: {
    widthMm: 105,
    heightMm: 148,
    widthPx: Math.round(105 * MM_TO_PX),
    heightPx: Math.round(148 * MM_TO_PX),
  },
  photo: {
    widthMm: 30,
    heightMm: 38,
    widthPx: Math.round(30 * MM_TO_PX),
    heightPx: Math.round(38 * MM_TO_PX),
  },
  margin: {
    mm: 3,
    px: Math.round(3 * MM_TO_PX),
  },
  grid: {
    columns: 3,
    rows: 3,
    count: 9,
  },
} as const;

export const PASSPORT_RATIO =
  PASSPORT_LAYOUT.photo.widthMm / PASSPORT_LAYOUT.photo.heightMm;
