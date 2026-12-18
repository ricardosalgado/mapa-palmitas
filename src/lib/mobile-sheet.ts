export type SheetSize = "collapsed" | "partial" | "expanded";
export const SHEET_HEIGHTS: Record<SheetSize, string> = {
  collapsed: "76px", partial: "46%", expanded: "80%",
};

// A short tap does not change state; canceled pointers never call this helper.
export function sheetSizeAfterDrag(size: SheetSize, deltaY: number): SheetSize {
  if (Math.abs(deltaY) < 36) return size;
  const sizes: SheetSize[] = ["collapsed", "partial", "expanded"];
  return sizes[Math.max(0, Math.min(2, sizes.indexOf(size) + (deltaY < 0 ? 1 : -1)))];
}
