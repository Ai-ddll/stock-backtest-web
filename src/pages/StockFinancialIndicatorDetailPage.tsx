import { Alert, Button, Card, Descriptions, Spin, Typography } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchStockFinancialIndicatorDetail } from '../api/stockFinancialIndicator'
import { formatDate, formatDateTime } from '../utils/format'
import {
  FINANCIAL_INDICATOR_GROUPS,
  FINANCIAL_INDICATOR_LABELS,
  formatMetricValue,
} from '../utils/stockFinancialIndicatorFields'

export default function StockFinancialIndicatorDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const { data, isLoading, error } = useQuery({
    queryKey: ['stock-financial-indicator-detail', id],
    queryFn: () => fetchStockFinancialIndicatorDetail(id!),
    enabled: !!id,
  })

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '120px auto' }} />
  }

  if (error || !data) {
    return (
      <Alert
        type="error"
        showIcon
        message={(error as Error)?.message ?? '财务指标数据不存在'}
        action={
          <Button size="small" onClick={() => navigate('/stock-financial-indicators')}>
            返回列表
          </Button>
        }
      />
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          财务指标详情 — {data.code}
        </Typography.Title>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/stock-financial-indicators')}>
          返回列表
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Descriptions bordered column={{ xs: 1, sm: 2, lg: 3 }} size="small">
          <Descriptions.Item label="股票代码">{data.code}</Descriptions.Item>
          <Descriptions.Item label="报告期">{formatDate(data.reportPeriod)}</Descriptions.Item>
          <Descriptions.Item label="公告日期">{formatDate(data.announceDate)}</Descriptions.Item>
          <Descriptions.Item label="记录 ID">{data.id}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{formatDateTime(data.createdAt)}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{formatDateTime(data.updatedAt)}</Descriptions.Item>
        </Descriptions>
      </Card>

      {FINANCIAL_INDICATOR_GROUPS.map((group) => (
        <Card key={group.title} title={group.title} size="small" style={{ marginBottom: 16 }}>
          <Descriptions bordered column={{ xs: 1, sm: 2, lg: 3 }} size="small">
            {group.keys.map((key) => (
              <Descriptions.Item key={key} label={FINANCIAL_INDICATOR_LABELS[key]}>
                {formatMetricValue(data[key])}
              </Descriptions.Item>
            ))}
          </Descriptions>
        </Card>
      ))}
    </div>
  )
}
