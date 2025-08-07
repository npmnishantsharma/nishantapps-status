'use client'

import { useEffect, useState } from 'react';
import { Shield, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { getSupabaseClient } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/GlassCard';
import { StatusIndicator, StatusBadge } from '@/components/StatusIndicator';
import { UptimeChart } from '@/components/UptimeChart';
import { LatencyChart } from '@/components/LatencyChart';
import { LatencyDisplay } from '@/components/LatencyDisplay';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface Service {
  id: string;
  name: string;
  description: string;
  status: 'operational' | 'degraded' | 'outage';
}

interface Incident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: string;
  created_at: string;
  resolved_at?: string;
}

export default function StatusPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [displaySettings, setDisplaySettings] = useState({
    show_uptime_bars: true,
    show_latency_graph: true,
    show_latency_values: true
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();
    fetchData(supabase);
    fetchDisplaySettings(supabase);
  }, []);

  const fetchData = async (supabase: ReturnType<typeof getSupabaseClient>) => {
    try {
      const [servicesRes, incidentsRes] = await Promise.all([
        supabase.from('services').select('*').order('order_index'),
        supabase.from('incidents').select('*').order('created_at', { ascending: false }).limit(10)
      ]);

      if (servicesRes.data) setServices(servicesRes.data);
      if (incidentsRes.data) setIncidents(incidentsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDisplaySettings = async (supabase: ReturnType<typeof getSupabaseClient>) => {
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'display_preferences')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data?.value) {
        setDisplaySettings(data.value as typeof displaySettings);
      }
    } catch (error) {
      console.error('Error fetching display settings:', error);
    }
  };

  const overallStatus = services.some(s => s.status === 'outage') 
    ? 'outage' 
    : services.some(s => s.status === 'degraded') 
    ? 'degraded' 
    : 'operational';

  const getStatusMessage = () => {
    switch (overallStatus) {
      case 'operational':
        return 'All Systems Operational';
      case 'degraded':
        return 'Some Systems Experiencing Issues';
      case 'outage':
        return 'Major Service Disruption';
      default:
        return 'Status Unknown';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-foreground">Loading status...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="relative z-10">
        <header className="border-b border-glass-border/30 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                <h1 className="text-xl font-semibold">AIport Status</h1>
              </div>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Link href="/auth">
                  <Button variant="outline" size="sm" className="bg-glass/50 backdrop-blur-sm border-glass-border/50">
                    Admin Login
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 space-y-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3">
              {overallStatus === 'operational' && <CheckCircle className="h-12 w-12 text-status-operational animate-pulse" />}
              {overallStatus === 'degraded' && <AlertTriangle className="h-12 w-12 text-status-degraded animate-pulse" />}
              {overallStatus === 'outage' && <AlertTriangle className="h-12 w-12 text-status-outage animate-pulse" />}
              <h2 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                {getStatusMessage()}
              </h2>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Monitor the real-time status of all our services and get notified about any incidents.
            </p>
          </div>

          <GlassCard className="p-6">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Service Status
            </h3>

            <div className="space-y-6">
              {services.map((service) => (
                <div 
                  key={service.id}
                  className="p-6 rounded-lg bg-glass/30 border border-glass-border/30 hover:bg-glass/50 transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-lg">{service.name}</h4>
                      <p className="text-sm text-muted-foreground">{service.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {displaySettings.show_latency_values && (
                        <LatencyDisplay serviceId={service.id} />
                      )}
                      <StatusBadge status={service.status} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {displaySettings.show_uptime_bars && (
                      <UptimeChart serviceId={service.id} />
                    )}

                    {displaySettings.show_latency_graph && (
                      <div>
                        <h5 className="text-sm font-medium text-muted-foreground mb-2">Response Time</h5>
                        <LatencyChart serviceId={service.id} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Incidents
            </h3>

            {incidents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-16 w-16 mx-auto mb-4 text-status-operational" />
                <p>No recent incidents to report. All systems are running smoothly!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {incidents.map((incident) => (
                  <div 
                    key={incident.id}
                    className="p-4 rounded-lg bg-glass/30 border border-glass-border/30"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium">{incident.title}</h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(incident.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mb-3">{incident.description}</p>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        incident.severity === 'critical' ? 'bg-status-outage/20 text-status-outage' :
                        incident.severity === 'high' ? 'bg-status-degraded/20 text-status-degraded' :
                        'bg-status-operational/20 text-status-operational'
                      }`}>
                        {incident.severity.toUpperCase()}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        Status: {incident.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </main>

        <footer className="border-t border-glass-border/30 mt-16">
          <div className="container mx-auto px-4 py-6 text-center text-muted-foreground">
            <p>&copy; 2025 NishantApps. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
