import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Users, 
  FileText,
  ArrowUpRight,
  MoreHorizontal,
  Layers as LayersIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({
    active: 0,
    blocked: 0,
    atRisk: 0,
    completed: 0
  });
  const [recentCampaigns, setRecentCampaigns] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'campaigns'), orderBy('startDate', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const campaigns = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentCampaigns(campaigns);
      
      // Calculate stats (in a real app, this might be a separate aggregation or cloud function)
      const active = snapshot.docs.filter(d => d.data().stage < 18).length;
      const blocked = snapshot.docs.filter(d => d.data().blockerStatus === true).length;
      const atRisk = snapshot.docs.filter(d => d.data().slaStatus === 'At Risk').length;
      setStats({ active, blocked, atRisk, completed: 0 });
    });
    return unsubscribe;
  }, []);

  const chartData = [
    { name: 'Mon', coverage: 45 },
    { name: 'Tue', coverage: 52 },
    { name: 'Wed', coverage: 48 },
    { name: 'Thu', coverage: 61 },
    { name: 'Fri', coverage: 55 },
    { name: 'Sat', coverage: 67 },
    { name: 'Sun', coverage: 72 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-condensed text-[24px] font-extrabold tracking-tight uppercase">Operations Dashboard</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">Campaign & influencer intelligence — KSA · UAE · Kuwait · Egypt</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.25 px-2.5 py-1.25 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10.5px] font-bold text-emerald-500 font-mono tracking-[0.2px]">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Data
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <StatCard 
          title="Active Campaigns" 
          value={stats.active} 
          sub="Currently running"
          color="orange"
        />
        <StatCard 
          title="Blocked" 
          value={stats.blocked} 
          sub="Requires Action"
          color="red"
        />
        <StatCard 
          title="At Risk (SLA)" 
          value={stats.atRisk} 
          sub="Below 70% coverage"
          color="amber"
        />
        <StatCard 
          title="Coverage Achievement" 
          value="84%" 
          sub="+5.2% vs Target"
          color="green"
        />
        <StatCard 
          title="Coverage Gap" 
          value="3,205" 
          sub="Units still needed"
          color="purple"
        />
      </div>

      {/* Campaigns Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 font-condensed text-[12.5px] font-extrabold text-foreground tracking-[1px] uppercase before:content-[''] before:w-[3px] before:h-[14px] before:rounded-[2px] before:bg-gc-orange">
            Campaigns
          </div>
          <span className="text-[11px] text-gc-orange font-bold font-condensed cursor-pointer">View all ›</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Status Card */}
          <div className="bg-card border border-border rounded-lg p-3.5 relative overflow-hidden">
            <div className="absolute opacity-[0.035] pointer-events-none font-condensed text-[68px] font-black text-gc-orange right-[-6px] bottom-[-8px] leading-none tracking-[-4px] select-none">GC</div>
            <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[1px] mb-2.5">Status</div>
            <div className="space-y-1.25">
              <StatusRow color="bg-emerald-500" name="Finished" value="890" textColor="text-emerald-500" />
              <StatusRow color="bg-gc-orange" name="Pending Approval" value="2" textColor="text-gc-orange" />
              <StatusRow color="bg-muted-foreground/50" name="Cancelled & Closed" value="30" />
              <StatusRow color="bg-border" name="Cancelled" value="45" />
              <StatusRow color="bg-rose-500" name="Declined" value="33" textColor="text-rose-500" />
            </div>
            <div className="h-px bg-border my-2" />
            <div className="flex justify-between items-center">
              <span className="font-condensed text-[9.5px] font-bold text-muted-foreground uppercase tracking-[0.5px]">Req. Approval</span>
              <span className="font-mono text-[13px] font-bold px-2 py-0.5 rounded-full bg-gc-orange/10 border border-gc-orange/25 text-gc-orange">20</span>
            </div>
          </div>

          {/* Risk Card */}
          <div className="bg-card border border-border rounded-lg p-3.5">
            <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[1px] mb-2.5 flex justify-between">
              At-Risk Breakdown <span className="font-mono text-[11px] font-bold text-muted-foreground/50">20 total</span>
            </div>
            <div className="grid grid-cols-2 gap-1.75">
              <RiskBox label="Critical" num="9" sub="Below 50%" type="crit" />
              <RiskBox label="High" num="2" sub="Below 60%" type="high" />
              <RiskBox label="Medium" num="6" sub="Below 70%" type="med" />
              <RiskBox label="Ended" num="0" sub="Incomplete" type="ok" />
            </div>
            <div className="mt-2.25 p-2 rounded-md bg-rose-500/10 border border-rose-500/20 flex justify-between items-center">
              <span className="font-condensed text-[9.5px] font-bold text-muted-foreground uppercase tracking-[0.5px]">Total Coverage Needed</span>
              <span className="font-mono text-[15px] font-bold text-rose-500">3,205</span>
            </div>
          </div>

          {/* Urgent Follow-up */}
          <div className="bg-card border border-border rounded-lg p-3.5">
            <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[1px] mb-2.5 flex justify-between items-center">
              Top 5 Urgent Follow-up
              <span className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[9px] font-bold px-1.75 py-0.5 rounded-md font-condensed tracking-[0.4px]">ACTION NOW</span>
            </div>
            <table className="w-full border-collapse mt-1.75">
              <thead>
                <tr className="border-b border-border">
                  <th className="font-condensed text-[9px] font-bold text-muted-foreground/60 uppercase tracking-[0.6px] py-1 px-1.75 text-left">Campaign</th>
                  <th className="font-condensed text-[9px] font-bold text-muted-foreground/60 uppercase tracking-[0.6px] py-1 px-1.75 text-left">Mkt</th>
                  <th className="font-condensed text-[9px] font-bold text-muted-foreground/60 uppercase tracking-[0.6px] py-1 px-1.75 text-left">Miss</th>
                  <th className="py-1 px-1.75"></th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="border-b border-border last:border-0 group">
                    <td className="text-[11.5px] py-1.5 px-1.75 group-hover:bg-secondary/50 transition-colors">Honey Butter – Pickup</td>
                    <td className="text-[11.5px] py-1.5 px-1.75 text-muted-foreground group-hover:bg-secondary/50 transition-colors">KSA</td>
                    <td className="py-1.5 px-1.75 group-hover:bg-secondary/50 transition-colors">
                      <span className="font-mono text-[10px] font-bold px-1.75 py-0.25 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500">9</span>
                    </td>
                    <td className="py-1.5 px-1.75 text-right group-hover:bg-secondary/50 transition-colors">
                      <button className="px-2.25 py-1 rounded-md border border-border bg-transparent text-[10.5px] font-bold text-muted-foreground cursor-pointer font-condensed tracking-[0.4px] hover:bg-gc-orange hover:border-gc-orange hover:text-white transition-all">Visit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Influencers Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 font-condensed text-[12.5px] font-extrabold text-foreground tracking-[1px] uppercase before:content-[''] before:w-[3px] before:h-[14px] before:rounded-[2px] before:bg-gc-orange">
            Influencers
          </div>
          <span className="text-[11px] text-gc-orange font-bold font-condensed cursor-pointer">Detailed chart ›</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-2.5">
          <InfStat val="12,000" label="Total" />
          <InfStat val="5,000" label="Pending" sub="Awaiting approval" color="text-amber-500" />
          <InfStat val="6,500" label="Approved" sub="Ready to activate" color="text-gc-purple" />
          <InfStat val="4,300" label="Confirmed" sub="Target: 6,000" color="text-emerald-500" />
          <InfStat val="670" label="Req. Approval" sub="500 inactive" color="text-rose-500" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Rates */}
          <div className="bg-card border border-border rounded-lg p-3.5">
            <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[1px] mb-2.5">Funnel Rates</div>
            <div className="flex gap-4 justify-center items-start py-2">
              <RateRing value={70} label="Approval" color="#E8630C" />
              <RateRing value={80} label="Confirmation" color="#52358C" />
            </div>
            <div className="h-px bg-border my-2" />
            <div className="p-2 rounded-md bg-gc-purple/10 border border-gc-purple/20 flex justify-between items-center">
              <span className="font-condensed text-[9.5px] font-bold text-muted-foreground uppercase tracking-[0.5px]">Target Confirmation</span>
              <span className="font-mono text-[14px] font-bold text-gc-purple">6,000</span>
            </div>
          </div>

          {/* Gender */}
          <div className="bg-card border border-border rounded-lg p-3.5">
            <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[1px] mb-2.5">Gender Split — Confirmed</div>
            <div className="flex justify-between text-[11px] font-bold font-condensed mb-1.75">
              <span className="text-gc-purple">57% Male</span>
              <span className="text-gc-orange">43% Female</span>
            </div>
            <div className="h-1.75 rounded-full overflow-hidden flex mb-2">
              <div className="bg-gc-purple w-[57%]" />
              <div className="bg-gc-orange w-[43%]" />
            </div>
            <div className="grid grid-cols-2 gap-1.75 mt-2">
              <div className="p-2.25 rounded-md bg-gc-purple/10 border border-gc-purple/20 text-center">
                <div className="font-mono text-[16px] font-semibold text-gc-purple">3,000</div>
                <div className="text-[9.5px] text-muted-foreground mt-0.25">Confirmed Male</div>
              </div>
              <div className="p-2.25 rounded-md bg-gc-orange/10 border border-gc-orange/20 text-center">
                <div className="font-mono text-[16px] font-semibold text-gc-orange">1,300</div>
                <div className="text-[9.5px] text-muted-foreground mt-0.25">Confirmed Female</div>
              </div>
            </div>
          </div>

          {/* Risk Levels */}
          <div className="bg-card border border-border rounded-lg p-2.75">
            <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[1px] mb-1.75">Risk Level — Missing Coverage</div>
            <div className="grid grid-cols-4 gap-1.5">
              <RiskCol label="Critical" val="20" type="crit" />
              <RiskCol label="High" val="20" type="high" />
              <RiskCol label="Med" val="20" type="med" />
              <RiskCol label="Low" val="20" type="low" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub, color }: any) {
  const colorMap: any = {
    orange: 'after:bg-gc-orange',
    red: 'after:bg-rose-500',
    amber: 'after:bg-amber-500',
    green: 'after:bg-emerald-500',
    purple: 'after:bg-gc-purple',
  };

  const textMap: any = {
    orange: 'text-gc-orange',
    red: 'text-rose-500',
    amber: 'text-amber-500',
    green: 'text-emerald-500',
    purple: 'text-gc-purple',
  };

  return (
    <div className={`bg-card border border-border rounded-lg p-3.5 cursor-pointer relative overflow-hidden transition-all duration-200 hover:border-gc-orange hover:bg-gc-orange/[0.04] after:content-[''] after:absolute after:top-0 after:left-0 after:right-0 after:h-[2px] after:rounded-t-lg ${colorMap[color]}`}>
      <div className="font-condensed text-[9.5px] font-bold text-muted-foreground uppercase tracking-[0.8px] mb-1.75">
        {title}
      </div>
      <div className={`font-mono text-[24px] font-semibold leading-none tracking-[-1px] ${textMap[color]}`}>
        {value}
      </div>
      <div className="text-[10px] text-muted-foreground/60 mt-1">
        {sub}
      </div>
    </div>
  );
}

function StatusRow({ color, name, value, textColor }: any) {
  return (
    <div className="flex items-center p-1.5 rounded-md bg-secondary/50 transition-colors hover:bg-secondary">
      <div className={`w-1.75 h-1.75 rounded-full flex-shrink-0 ${color}`} />
      <div className="flex-1 text-[12px] text-muted-foreground ml-2">{name}</div>
      <div className={`font-mono text-[12px] font-semibold ${textColor || 'text-foreground'}`}>{value}</div>
    </div>
  );
}

function RiskBox({ label, num, sub, type }: any) {
  const styles: any = {
    crit: 'bg-rose-500/10 border-rose-500/20 text-rose-500',
    high: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
    med: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500',
    ok: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500',
  };

  return (
    <div className={`p-2.25 rounded-md border ${styles[type]}`}>
      <div className="font-condensed text-[9px] font-bold uppercase tracking-[0.8px] mb-0.75">{label}</div>
      <div className="font-mono text-[22px] font-semibold leading-none">{num}</div>
      <div className="text-[9.5px] mt-0.25 opacity-65">{sub}</div>
    </div>
  );
}

function InfStat({ val, label, sub, color }: any) {
  return (
    <div className="bg-secondary/50 border border-border rounded-md p-2.5 transition-colors hover:bg-secondary">
      <div className={`font-mono text-[17px] font-semibold ${color || 'text-foreground'}`}>{val}</div>
      <div className="font-condensed text-[9px] font-bold text-muted-foreground uppercase tracking-[0.7px] mt-0.5">{label}</div>
      {sub && <div className="text-[9.5px] text-muted-foreground/40 mt-0.25">{sub}</div>}
    </div>
  );
}

function RateRing({ value, label, color }: any) {
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="text-center">
      <div className="relative w-[68px] h-[68px] mx-auto mb-1.25">
        <svg viewBox="0 0 68 68" className="w-full h-full -rotate-90">
          <circle className="fill-none stroke-border stroke-[5]" cx="34" cy="34" r={radius} />
          <circle 
            className="fill-none stroke-[5] stroke-linecap-round transition-all duration-500" 
            cx="34" cy="34" r={radius} 
            stroke={color}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-mono text-[14px] font-semibold text-foreground">
          {value}%
        </div>
      </div>
      <div className="font-condensed text-[10px] font-bold text-muted-foreground uppercase tracking-[0.7px]">{label}</div>
    </div>
  );
}

function RiskCol({ label, val, type }: any) {
  const styles: any = {
    crit: 'bg-rose-500/10 text-rose-500',
    high: 'bg-amber-500/10 text-amber-500',
    med: 'bg-yellow-500/10 text-yellow-500',
    low: 'bg-emerald-500/10 text-emerald-500',
  };

  return (
    <div className="rounded-md overflow-hidden border border-border">
      <div className={`px-2.25 py-1.5 font-condensed text-[9.5px] font-bold uppercase tracking-[0.6px] flex justify-between items-center ${styles[type]}`}>
        {label} <span className="font-mono text-[12px]">{val}</span>
      </div>
      <div className="space-y-0">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-2.25 py-1 text-[11px] text-muted-foreground border-t border-border flex justify-between items-center hover:bg-secondary transition-colors">
            Youlious R. <span className={`font-mono text-[9.5px] font-bold px-1.25 rounded-[4px] ${styles[type]}`}>×{5-i}</span>
          </div>
        ))}
        <div className="px-2.25 py-1 text-[9.5px] font-bold border-t border-border cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
          +14 more
        </div>
      </div>
    </div>
  );
}

function CustomLayersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
  );
}

function getStageName(stage: number) {
  const stages = [
    '',
    'Intake', 'Validation', 'Blocked', 'Ready for Setup', 'Setup',
    'List Prep', 'List Review', 'Invitations', 'Reminder 1', 'Reminder 2',
    'Confirmations', 'Scheduling', 'Execution', 'Coverage', 'Recovery',
    'QA Review', 'Reporting', 'Closure'
  ];
  return stages[stage] || 'Unknown';
}
