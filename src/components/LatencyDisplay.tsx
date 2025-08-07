'use client'

import { useState, useEffect, useCallback } from 'react'
import { Activity } from 'lucide-react'
import { getSupabaseClient } from '@/integrations/supabase/client'

interface LatencyDisplayProps {
  serviceId: string
  className?: string
}

export const LatencyDisplay = ({ serviceId, className = '' }: LatencyDisplayProps) => {
  const [currentLatency, setCurrentLatency] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchCurrentLatency = useCallback(async () => {
    try {
      const supabase = getSupabaseClient()

      const { data, error } = await supabase
        .from('latency_measurements')
        .select('latency_ms')
        .eq('service_id', serviceId)
        .order('recorded_at', { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== 'PGRST116') throw error

      setCurrentLatency(data?.latency_ms || null)
    } catch (error) {
      console.error('Error fetching current latency:', error)
    } finally {
      setLoading(false)
    }
  }, [serviceId])

  useEffect(() => {
    fetchCurrentLatency()
  }, [fetchCurrentLatency])

  const getLatencyStatus = (latency: number) => {
    if (latency <= 100) return { color: 'text-status-operational', label: 'Excellent' }
    if (latency <= 200) return { color: 'text-status-degraded', label: 'Good' }
    return { color: 'text-status-outage', label: 'Poor' }
  }

  if (loading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Activity className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    )
  }

  if (!currentLatency) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Activity className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">No data</span>
      </div>
    )
  }

  const status = getLatencyStatus(currentLatency)

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Activity className={`h-4 w-4 ${status.color}`} />
      <div className="text-sm">
        <span className="font-medium">{currentLatency}ms</span>
        <span className={`ml-1 ${status.color}`}>({status.label})</span>
      </div>
    </div>
  )
}
