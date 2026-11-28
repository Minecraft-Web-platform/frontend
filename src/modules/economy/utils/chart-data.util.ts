import type { UTCTimestamp } from 'lightweight-charts';

export interface HistoryPointInput {
  createdAt: string | Date;
  price?: number;
  rate?: number;
}

export interface ChartSeriesPoint {
  time: UTCTimestamp;
  value: number;
}

/**
 * Maps price/rate history entries to deduplicated lightweight-charts series points
 * preserving order of appearance.
 */
export function buildUniqueChartSeries(
  history: HistoryPointInput[],
  valueSelector: (point: HistoryPointInput) => number = (point) => point.price ?? point.rate ?? 0,
): ChartSeriesPoint[] {
  const uniqueData: ChartSeriesPoint[] = [];
  const seenTimes = new Set<number>();

  for (const point of history) {
    const time = Math.floor(new Date(point.createdAt).getTime() / 1000);
    if (!seenTimes.has(time)) {
      seenTimes.add(time);
      uniqueData.push({
        time: time as UTCTimestamp,
        value: valueSelector(point),
      });
    }
  }

  return uniqueData;
}
