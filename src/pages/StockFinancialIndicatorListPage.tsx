import { useMemo, useState } from 'react'
import { Button, Card, Col, InputNumber, Row, Select, Table, Typography } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'
import { ClearOutlined, SearchOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchStockFinancialIndicator } from '../api/stockFinancialIndicator'
import { fetchStocks } from '../api/stocks'
import type { StockFinancialIndicator } from '../types'
import { symbolToBarCode } from '../utils/barCode'
import { formatDate } from '../utils/format'
import { formatMetricValue } from '../utils/stockFinancialIndicatorFields'

const DEFAULT_LIMIT = 500
const DEFAULT_PAGE_SIZE = 50

type ListRow = StockFinancialIndicator & { stockName: string }

function compareText(a?: string | null, b?: string | null) {
  return (a ?? '').localeCompare(b ?? '', 'zh-CN')
}

function compareNumber(a?: number | null, b?: number | null) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  return a - b
}

function compareDate(a?: string | null, b?: string | null) {
  return compareText(a?.slice(0, 10), b?.slice(0, 10))
}

export default function StockFinancialIndicatorListPage() {
  const [draftCode, setDraftCode] = useState<string>()
  const [draftLimit, setDraftLimit] = useState<number | null>(DEFAULT_LIMIT)
  const [appliedCode, setAppliedCode] = useState<string>()
  const [appliedLimit, setAppliedLimit] = useState(DEFAULT_LIMIT)
  const [searchTick, setSearchTick] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const { data: stocks = [], isLoading: stocksLoading } = useQuery({
    queryKey: ['stocks'],
    queryFn: fetchStocks,
  })

  const stockNameByCode = useMemo(() => {
    const map = new Map<string, string>()
    for (const stock of stocks) {
      const code = symbolToBarCode(stock.symbol)
      map.set(code, stock.name)
      map.set(stock.symbol, stock.name)
    }
    return map
  }, [stocks])

  const stockOptions = useMemo(
    () =>
      stocks.map((s) => {
        const code = symbolToBarCode(s.symbol)
        return {
          value: code,
          label: `${code} ${s.name}`,
        }
      }),
    [stocks],
  )

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['stock-financial-indicator', searchTick, appliedCode, appliedLimit],
    queryFn: () =>
      fetchStockFinancialIndicator({
        code: appliedCode || undefined,
        limit: appliedLimit,
      }),
  })

  const rows: ListRow[] = useMemo(
    () =>
      (data ?? []).map((row) => ({
        ...row,
        stockName: stockNameByCode.get(row.code) ?? stockNameByCode.get(symbolToBarCode(row.code)) ?? '-',
      })),
    [data, stockNameByCode],
  )

  const columns: ColumnsType<ListRow> = useMemo(
    () => [
      {
        title: '股票代码',
        dataIndex: 'code',
        key: 'code',
        width: 120,
        fixed: 'left',
        sorter: (a, b) => compareText(a.code, b.code),
        render: (v, row) => (
          <Link to={`/stock-financial-indicators/${row.id}`}>{v}</Link>
        ),
      },
      {
        title: '股票名称',
        dataIndex: 'stockName',
        key: 'stockName',
        width: 120,
        sorter: (a, b) => compareText(a.stockName, b.stockName),
      },
      {
        title: '报告期',
        dataIndex: 'reportPeriod',
        key: 'reportPeriod',
        width: 120,
        sorter: (a, b) => compareDate(a.reportPeriod, b.reportPeriod),
        defaultSortOrder: 'descend',
        render: (v) => formatDate(v),
      },
      {
        title: '公告日期',
        dataIndex: 'announceDate',
        key: 'announceDate',
        width: 120,
        sorter: (a, b) => compareDate(a.announceDate, b.announceDate),
        render: (v) => formatDate(v),
      },
      {
        title: '基本每股收益',
        dataIndex: 'basicEps',
        key: 'basicEps',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.basicEps, b.basicEps),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '每股净资产',
        dataIndex: 'netAssetPerShare',
        key: 'netAssetPerShare',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.netAssetPerShare, b.netAssetPerShare),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '净资产收益率',
        dataIndex: 'roe',
        key: 'roe',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.roe, b.roe),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '销售净利率',
        dataIndex: 'netProfitMargin',
        key: 'netProfitMargin',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.netProfitMargin, b.netProfitMargin),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '销售毛利率',
        dataIndex: 'grossProfitMargin',
        key: 'grossProfitMargin',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.grossProfitMargin, b.grossProfitMargin),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '资产负债率',
        dataIndex: 'debtToAssetRatio',
        key: 'debtToAssetRatio',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.debtToAssetRatio, b.debtToAssetRatio),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '净利润同比',
        dataIndex: 'netProfitYoy',
        key: 'netProfitYoy',
        width: 120,
        align: 'right',
        sorter: (a, b) => compareNumber(a.netProfitYoy, b.netProfitYoy),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '营业总收入同比',
        dataIndex: 'totalRevenueYoy',
        key: 'totalRevenueYoy',
        width: 140,
        align: 'right',
        sorter: (a, b) => compareNumber(a.totalRevenueYoy, b.totalRevenueYoy),
        render: (v) => formatMetricValue(v),
      },
      {
        title: '操作',
        key: 'action',
        width: 80,
        fixed: 'right',
        render: (_, row) => <Link to={`/stock-financial-indicators/${row.id}`}>详情</Link>,
      },
    ],
    [],
  )

  const applyFilters = () => {
    setAppliedCode(draftCode)
    setAppliedLimit(draftLimit && draftLimit > 0 ? draftLimit : DEFAULT_LIMIT)
    setCurrent(1)
    setSearchTick((tick) => tick + 1)
  }

  const resetFilters = () => {
    setDraftCode(undefined)
    setDraftLimit(DEFAULT_LIMIT)
    setAppliedCode(undefined)
    setAppliedLimit(DEFAULT_LIMIT)
    setCurrent(1)
    setSearchTick((tick) => tick + 1)
  }

  const handleTableChange: TableProps<ListRow>['onChange'] = (pagination) => {
    if (pagination.current != null) {
      setCurrent(pagination.current)
    }
    if (pagination.pageSize != null) {
      setPageSize(pagination.pageSize)
    }
  }

  return (
    <div>
      <Typography.Title level={3}>财务指标数据</Typography.Title>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="bottom">
          <Col xs={24} sm={12} md={10} lg={8}>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              股票
            </Typography.Text>
            <Select
              allowClear
              showSearch
              size="small"
              style={{ width: '100%', marginTop: 4 }}
              placeholder="搜索股票代码或名称"
              loading={stocksLoading}
              optionFilterProp="label"
              options={stockOptions}
              value={draftCode}
              onChange={(value) => setDraftCode(value)}
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={4}>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              返回条数
            </Typography.Text>
            <InputNumber
              size="small"
              style={{ width: '100%', marginTop: 4 }}
              min={1}
              max={5000}
              value={draftLimit}
              onChange={(v) => setDraftLimit(v)}
            />
          </Col>
          <Col xs={24} sm={24} md={6} lg={12}>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <Button type="primary" size="small" icon={<SearchOutlined />} onClick={applyFilters}>
                查询
              </Button>
              <Button
                size="small"
                icon={<ClearOutlined />}
                disabled={!appliedCode && appliedLimit === DEFAULT_LIMIT && !draftCode}
                onClick={resetFilters}
              >
                重置
              </Button>
            </div>
          </Col>
        </Row>
        <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
          {appliedCode ? `股票 ${appliedCode} 共 ${rows.length} 条` : `共 ${rows.length} 条记录`}
        </Typography.Text>
      </Card>

      <Card>
        <Table
          rowKey="id"
          size="small"
          loading={isLoading || isFetching}
          dataSource={rows}
          columns={columns}
          scroll={{ x: 1500 }}
          onChange={handleTableChange}
          pagination={{
            current,
            pageSize,
            showSizeChanger: true,
            pageSizeOptions: [50, 100, 200, 500],
            showTotal: (count) => `共 ${count} 条`,
          }}
        />
      </Card>
    </div>
  )
}
