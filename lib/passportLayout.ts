const DPI = 300;
const MM_TO_PX = DPI / 25.4;
const GRID_COLUMNS = 3;
const GRID_ROWS = 3;
const GRID_SLOTS = GRID_COLUMNS * GRID_ROWS;

export const COPY_COUNTS = [1, 2, 3, 4, 6, 9] as const;
export type CopyCount = (typeof COPY_COUNTS)[number];

export const SHEET_PRESETS = {
  a6: { label: "A6", widthMm: 105, heightMm: 148, widthPx: 1240, heightPx: 1748 },
  "4x6": { label: "4 x 6 in", widthMm: 101.6, heightMm: 152.4, widthPx: 1200, heightPx: 1800 },
  a4: { label: "A4", widthMm: 210, heightMm: 297, widthPx: 2480, heightPx: 3508 },
} as const;

export type SheetSize = keyof typeof SHEET_PRESETS;

export const PASSPORT_PHOTO = {
  widthMm: 30,
  heightMm: 38,
  widthPx: Math.round(30 * MM_TO_PX),
  heightPx: Math.round(38 * MM_TO_PX),
} as const;

const MARGIN = {
  mm: 3,
  px: Math.round(3 * MM_TO_PX),
} as const;

export interface PassportLayout {
  dpi: number;
  paper: { widthPx: number; heightPx: number };
  photo: { widthPx: number; heightPx: number };
  margin: typeof MARGIN;
  grid: {
    columns: typeof GRID_COLUMNS;
    rows: typeof GRID_ROWS;
    slots: typeof GRID_SLOTS;
    count: number;
  };
}

/**
 * Creates one fixed 3 x 3 sheet layout. Photo dimensions are used as supplied
 * and are never scaled to satisfy the requested copy count.
 */
export function createPassportSheetLayout(
  sheetWidth: number,
  sheetHeight: number,
  photoWidth: number,
  photoHeight: number,
  copyCount: number,
): PassportLayout {
  const requestedCount = Math.max(0, Math.floor(copyCount));

  // TODO: Add multi-sheet support if more than one 3 x 3 sheet is needed.
  const filledSlots = Math.min(requestedCount, GRID_SLOTS);

  return {
    dpi: DPI,
    paper: { widthPx: sheetWidth, heightPx: sheetHeight },
    photo: { widthPx: photoWidth, heightPx: photoHeight },
    margin: MARGIN,
    grid: {
      columns: GRID_COLUMNS,
      rows: GRID_ROWS,
      slots: GRID_SLOTS,
      count: filledSlots,
    },
  };
}

/** The fixed-grid copy choices available in the export control. */
export function getValidCopyCounts(): CopyCount[] {
  return [...COPY_COUNTS];
}

// Existing A6, 9-photo layout: same photo size, 3 x 3 grid, and 3 mm spacing.
export const PASSPORT_LAYOUT = createPassportSheetLayout(
  SHEET_PRESETS.a6.widthPx,
  SHEET_PRESETS.a6.heightPx,
  PASSPORT_PHOTO.widthPx,
  PASSPORT_PHOTO.heightPx,
  9,
);

export const PASSPORT_RATIO =
  PASSPORT_PHOTO.widthMm / PASSPORT_PHOTO.heightMm;
