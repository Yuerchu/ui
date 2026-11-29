/** 瀑布流几何：依次把内容放到当前最短列。同高时选逻辑起点一列，保持 DOM 顺序和从上到下的视觉顺序一致。 */
export function masonryLayout(heights: readonly number[], width: number, minColumnWidth: number, maxColumns: number, gap: number) {
  if (!Number.isFinite(minColumnWidth) || minColumnWidth <= 0) throw new Error("Masonry requires a positive minimum column width.");
  if (!Number.isInteger(maxColumns) || maxColumns < 1) throw new Error("Masonry requires a positive integer column count.");
  const columns = Math.min(maxColumns, Math.max(1, Math.floor((width + gap) / (minColumnWidth + gap))));
  const columnWidth = Math.max(0, (width - (columns - 1) * gap) / columns);
  const bottoms = Array<number>(columns).fill(0);
  const positions = heights.map((height) => {
    const top = Math.min(...bottoms);
    const column = bottoms.indexOf(top);
    bottoms[column] = top + Math.max(0, height) + gap;
    return { top, start: column * (columnWidth + gap), width: columnWidth };
  });
  return { positions, height: heights.length ? Math.max(...bottoms) - gap : 0, columns };
}
