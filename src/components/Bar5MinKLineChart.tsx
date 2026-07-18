import ReactECharts from 'echarts-for-react'
import type { Bar5Min } from '../types'
import { formatDateTime } from '../utils/format'
import { sma, volumeRatioBySameTime } from '../utils/indicators'

const MA_COLORS = ['#f5d76e', '#e040fb', '#42a5f5', '#ff9800', '#26a69a', '#ab47bc', '#ef5350', '#78909c']

interface Bar5MinKLineChartProps {
  bars: Bar5Min[]
  /** 均线周期列表，如 [10, 20, 30] */
  maPeriods?: number[]
  /** 是否显示量比线 */
  showVolumeRatio?: boolean
  height?: number
}

export default function Bar5MinKLineChart({
  bars,
  maPeriods = [],
  showVolumeRatio = false,
  height,
}: Bar5MinKLineChartProps) {
  const times = bars.map((b) => formatDateTime(b.tradeTime))
  const ohlc = bars.map((b) => [b.openPrice, b.closePrice, b.lowPrice, b.highPrice])
  const volumes = bars.map((b) => b.volume)
  const closes = bars.map((b) => b.closePrice)
  const periods = [...new Set(maPeriods.filter((p) => Number.isInteger(p) && p >= 2))].sort(
    (a, b) => a - b,
  )

  const maSeries = periods.map((period, idx) => ({
    name: `M${period}`,
    type: 'line' as const,
    data: sma(closes, period),
    smooth: false,
    showSymbol: false,
    lineStyle: { width: 1.2, color: MA_COLORS[idx % MA_COLORS.length] },
    itemStyle: { color: MA_COLORS[idx % MA_COLORS.length] },
    z: 3,
  }))

  const volumeRatios = showVolumeRatio
    ? volumeRatioBySameTime(
        volumes,
        bars.map((b) => b.tradeTime),
      )
    : []

  const chartHeight = height ?? (showVolumeRatio ? 560 : 480)

  const grids = showVolumeRatio
    ? [
        { left: 70, right: 50, top: 40, height: '42%' },
        { left: 70, right: 50, top: '54%', height: '14%' },
        { left: 70, right: 50, top: '72%', height: '12%' },
      ]
    : [
        { left: 70, right: 20, top: 40, height: '58%' },
        { left: 70, right: 20, top: '72%', height: '18%' },
      ]

  const xAxes = [
    {
      type: 'category' as const,
      data: times,
      boundaryGap: false,
      axisLine: { onZero: false },
      splitLine: { show: false },
      axisLabel: { showMaxLabel: true, hideOverlap: true },
      min: 'dataMin',
      max: 'dataMax',
    },
    {
      type: 'category' as const,
      gridIndex: 1,
      data: times,
      boundaryGap: false,
      axisLine: { onZero: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      min: 'dataMin',
      max: 'dataMax',
    },
    ...(showVolumeRatio
      ? [
          {
            type: 'category' as const,
            gridIndex: 2,
            data: times,
            boundaryGap: false,
            axisLine: { onZero: false },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: { show: false },
            min: 'dataMin',
            max: 'dataMax',
          },
        ]
      : []),
  ]

  const yAxes = [
    { scale: true, splitArea: { show: true } },
    {
      scale: true,
      gridIndex: 1,
      splitNumber: 2,
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
    },
    ...(showVolumeRatio
      ? [
          {
            scale: true,
            gridIndex: 2,
            splitNumber: 2,
            axisLabel: { formatter: (v: number) => v.toFixed(1) },
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { show: true, lineStyle: { type: 'dashed' as const } },
          },
        ]
      : []),
  ]

  const zoomAxes = showVolumeRatio ? [0, 1, 2] : [0, 1]

  const option = {
    animation: false,
    legend: {
      top: 4,
      data: ['现价', ...periods.map((p) => `M${p}`), ...(showVolumeRatio ? ['量比'] : [])],
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    axisPointer: { link: [{ xAxisIndex: 'all' }] },
    grid: grids,
    xAxis: xAxes,
    yAxis: yAxes,
    dataZoom: [
      { type: 'inside', xAxisIndex: zoomAxes, start: 60, end: 100 },
      { show: true, xAxisIndex: zoomAxes, type: 'slider', bottom: 10, start: 60, end: 100 },
    ],
    series: [
      {
        name: '5分钟K线',
        type: 'candlestick',
        data: ohlc,
        itemStyle: {
          color: '#ef5350',
          color0: '#26a69a',
          borderColor: '#ef5350',
          borderColor0: '#26a69a',
        },
      },
      {
        name: '现价',
        type: 'line',
        data: closes,
        smooth: false,
        showSymbol: false,
        lineStyle: { width: 1.5, color: '#ef5350' },
        itemStyle: { color: '#ef5350' },
        z: 4,
      },
      ...maSeries,
      {
        name: '成交量',
        type: 'bar',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: volumes,
        itemStyle: {
          color: (params: { dataIndex: number }) => {
            const bar = bars[params.dataIndex]
            return bar.closePrice >= bar.openPrice ? '#ef5350' : '#26a69a'
          },
        },
      },
      ...(showVolumeRatio
        ? [
            {
              name: '量比',
              type: 'line' as const,
              xAxisIndex: 2,
              yAxisIndex: 2,
              data: volumeRatios,
              smooth: false,
              showSymbol: false,
              lineStyle: { width: 1.2, color: '#5c6bc0' },
              itemStyle: { color: '#5c6bc0' },
              markLine: {
                silent: true,
                symbol: 'none',
                lineStyle: { type: 'dashed' as const, color: '#90a4ae', width: 1 },
                data: [{ yAxis: 1 }],
                label: { formatter: '1' },
              },
            },
          ]
        : []),
    ],
  }

  return <ReactECharts option={option} style={{ height: chartHeight }} notMerge lazyUpdate />
}
