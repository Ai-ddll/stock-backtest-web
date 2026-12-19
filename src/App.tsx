import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Bar5MinMarketPage from './pages/Bar5MinMarketPage'
import Bar5MinPage from './pages/Bar5MinPage'
import DailyBarPage from './pages/DailyBarPage'
import StockDividendPage from './pages/StockDividendPage'
import StockFinancialIndicatorDetailPage from './pages/StockFinancialIndicatorDetailPage'
import StockFinancialIndicatorListPage from './pages/StockFinancialIndicatorListPage'
import StockFinancialIndicatorPage from './pages/StockFinancialIndicatorPage'
import GridTier5MinBacktestPage from './pages/GridTier5MinBacktestPage'
import MaCrossTier5MinBacktestPage from './pages/MaCrossTier5MinBacktestPage'
import BacktestPage from './pages/BacktestPage'
import DashboardPage from './pages/DashboardPage'
import StocksPage from './pages/StocksPage'
import StrategiesPage from './pages/StrategiesPage'
import TaskDetailPage from './pages/TaskDetailPage'
import TasksPage from './pages/TasksPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="stocks" element={<StocksPage />} />
          <Route path="daily-bar" element={<DailyBarPage />} />
          <Route path="bar5min" element={<Bar5MinPage />} />
          <Route path="index-bar5min" element={<Bar5MinPage indexMode />} />
          <Route path="stock-dividend" element={<StockDividendPage />} />
          <Route path="stock-financial-indicator" element={<StockFinancialIndicatorPage />} />
          <Route path="stock-financial-indicators" element={<StockFinancialIndicatorListPage />} />
          <Route
            path="stock-financial-indicators/:id"
            element={<StockFinancialIndicatorDetailPage />}
          />
          <Route path="bar5min/market" element={<Bar5MinMarketPage />} />
          <Route path="backtest/grid-tier-5min" element={<GridTier5MinBacktestPage />} />
          <Route path="backtest/ma-cross-tier-5min" element={<MaCrossTier5MinBacktestPage />} />
          <Route path="backtest" element={<BacktestPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="tasks/:taskId" element={<TaskDetailPage />} />
          <Route path="strategies" element={<StrategiesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
