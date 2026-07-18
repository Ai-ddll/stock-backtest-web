/** 简单移动平均；前 period-1 个点为 null */
export function sma(values: number[], period: number): (number | null)[] {
  if (period < 1) {
    throw new Error('period must be >= 1')
  }
  const out: (number | null)[] = new Array(values.length).fill(null)
  if (values.length < period) {
    return out
  }
  let sum = 0
  for (let i = 0; i < values.length; i++) {
    sum += values[i]
    if (i >= period) {
      sum -= values[i - period]
    }
    if (i >= period - 1) {
      out[i] = sum / period
    }
  }
  return out
}

/**
 * 量比：当前成交量 / 过去 lookbackDays 个交易日同一时刻成交量均值。
 * 若无历史同时段样本则返回 null。
 */
export function volumeRatioBySameTime(
  volumes: number[],
  tradeTimes: string[],
  lookbackDays = 5,
): (number | null)[] {
  const out: (number | null)[] = new Array(volumes.length).fill(null)
  const historyBySlot = new Map<string, number[]>()

  for (let i = 0; i < volumes.length; i++) {
    const slot = timeOfDay(tradeTimes[i])
    const hist = historyBySlot.get(slot) ?? []
    if (hist.length > 0) {
      const sample = hist.slice(-lookbackDays)
      const avg = sample.reduce((a, b) => a + b, 0) / sample.length
      out[i] = avg > 0 ? volumes[i] / avg : null
    }
    hist.push(volumes[i])
    historyBySlot.set(slot, hist)
  }
  return out
}

function timeOfDay(tradeTime: string): string {
  // 兼容 "YYYY-MM-DDTHH:mm:ss" / "YYYY-MM-DD HH:mm:ss"
  const t = tradeTime.includes('T') ? tradeTime.split('T')[1] : tradeTime.split(' ')[1]
  return (t ?? '').slice(0, 5)
}
