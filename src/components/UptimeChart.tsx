'use client'

import { useState, useEffect } from 'react';
import { getSupabaseClient } from '@/integrations/supabase/client';

interface UptimeChartProps {
  serviceId: string;
  className?: string;
}

interface StatusHistoryEntry {
  status: 'operational' | 'degraded' | 'outage';
  recorded_at: string;
}

export const UptimeChart = ({ serviceId, className = '' }: UptimeChartProps) => {
  const [statusHistory, setStatusHistory] = useState<StatusHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatusHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId]);

  const fetchStatusHistory = async () => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('service_status_history')
        .select('status, recorded_at')
        .eq('service_id', serviceId)
        .gte('recorded_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
        .order('recorded_at', { ascending: true });

      if (error) throw error;

      setStatusHistory(data || []);
    } catch (error) {
      console.error('Error fetching status history:', error);
    } finally {
      setLoading(false);
    }
  };

  const dailyStatus = statusHistory.reduce((acc, entry) => {
    const date = new Date(entry.recorded_at).toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = { operational: 0, degraded: 0, outage: 0 };
    }
    acc[date][entry.status]++;
    return acc;
  }, {} as Record<string, Record<'operational' | 'degraded' | 'outage', number>>);

  const uptimeData = [];
  for (let i = 89; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const dayData = dailyStatus[dateStr];
    let status: 'operational' | 'degraded' | 'outage' = 'operational';

    if (dayData) {
      const maxCount = Math.max(dayData.operational, dayData.degraded, dayData.outage);
      if (dayData.outage === maxCount) status = 'outage';
      else if (dayData.degraded === maxCount) status = 'degraded';
    }

    uptimeData.push({ date: dateStr, status });
  }

  const uptimePercentage =
    (uptimeData.filter((d) => d.status === 'operational').length / uptimeData.length) * 100;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'bg-status-operational';
      case 'degraded':
        return 'bg-status-degraded';
      case 'outage':
        return 'bg-status-outage';
      default:
        return 'bg-muted';
    }
  };

  if (loading) {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>90 days ago</span>
          <span>Loading...</span>
          <span>Today</span>
        </div>
        <div className="flex gap-px h-8 rounded overflow-hidden bg-muted/20 animate-pulse" />
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>90 days ago</span>
        <span className="font-medium text-foreground">{uptimePercentage.toFixed(2)}% uptime</span>
        <span>Today</span>
      </div>

      <div className="flex gap-px h-8 rounded overflow-hidden bg-muted/20">
        {uptimeData.map((day, index) => (
          <div
            key={index}
            className={`flex-1 ${getStatusColor(day.status)} transition-opacity hover:opacity-80`}
            title={`${day.date}: ${day.status}`}
          />
        ))}
      </div>
    </div>
  );
};
