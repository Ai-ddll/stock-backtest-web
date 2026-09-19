import { postData } from './client'
import type {
  BacktestTask,
  MaCrossTier5MinBacktestRequest,
  MaCrossTier5MinBatchBacktestRequest,
} from '../types'

export function runMaCrossTier5MinBacktest(request: MaCrossTier5MinBacktestRequest) {
  return postData<BacktestTask, MaCrossTier5MinBacktestRequest>(
    '/api/backtest/ma-cross-tier-5min/run',
    request,
  )
}

/** 批量回测最多 50000 组，单次请求超时 72 小时 */
const BATCH_BACKTEST_TIMEOUT_MS = 259_200_000

export function runMaCrossTier5MinBacktestBatch(
  request: MaCrossTier5MinBatchBacktestRequest,
  signal?: AbortSignal,
) {
  return postData<BacktestTask[], MaCrossTier5MinBatchBacktestRequest>(
    '/api/backtest/ma-cross-tier-5min/run-batch',
    request,
    { timeout: BATCH_BACKTEST_TIMEOUT_MS, signal },
  )
}

export function cancelMaCrossTier5MinBacktestBatch(cancelToken: string) {
  return postData<{ cancelled: boolean }, { cancelToken: string }>(
    '/api/backtest/ma-cross-tier-5min/cancel-batch',
    { cancelToken },
  )
}
