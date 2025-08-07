'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { getSupabaseClient } from '@/integrations/supabase/client'

interface LatencyChartProps {
  serviceId: string
  className?: string
}

interface LatencyMeasurement {
  latency_ms: number
  recorded_at: string
}

export const LatencyChart = ({ serviceId, className = '' }: LatencyChartProps) => {
  const [latencyData, setLatencyData] = useState<LatencyMeasurement[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLatencyData = useCallback(async () => {
    const supabase = getSupabaseClient()
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('latency_measurements')
        .select('latency_ms, recorded_at')
        .eq('service_id', serviceId)
        .gte('recorded_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('recorded_at', { ascending: true })

      if (error) throw error
      setLatencyData(data || [])
    } catch (err) {
      console.error('Failed to fetch latency data:', err)
    } finally {
      setLoading(false)
    }
  }, [serviceId])

  useEffect(() => {
    fetchLatencyData()
  }, [fetchLatencyData])

  const chartData = latencyData.map(entry => ({
    time: new Date(entry.recorded_at).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }),
    latency: entry.latency_ms
  }))

  const averageLatency = latencyData.length
    ? Math.round(latencyData.reduce((sum, m) => sum + m.latency_ms, 0) / latencyData.length)
    : 0

  if (loading) {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="text-sm text-muted-foreground">Loading latency data...</div>
        <div className="h-32 bg-muted/20 rounded animate-pulse" />
      </div>
    )
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Last 24 hours</span>
        <span className="font-medium text-foreground">Avg: {averageLatency}ms</span>
      </div>
      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="time" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10 }} domain={['dataMin - 10', 'dataMax + 10']} />
            <Tooltip
              labelFormatter={(v) => `Time: ${v}`}
              formatter={(value: number) => [`${value}ms`, 'Latency']}
              contentStyle={{
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: 'white'
              }}
            />
            <Line
              type="monotone"
              dataKey="latency"
              stroke="#a855f7"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#a855f7" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
