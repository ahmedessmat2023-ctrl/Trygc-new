import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, updateDoc, collection, query, where, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Users, 
  FileText, 
  ShieldCheck,
  MessageSquare,
  ArrowLeft,
  MoreHorizontal,
  Calendar,
  ExternalLink,
  Plus
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { toast } from 'sonner';
import InfluencerWorkspace from '../components/InfluencerWorkspace';
import BlockerTab from '../components/BlockerTab';
import CoverageTab from '../components/CoverageTab';

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsubscribe = onSnapshot(doc(db, 'campaigns', id), (snapshot) => {
      if (snapshot.exists()) {
        setCampaign({ id: snapshot.id, ...snapshot.data() });
      } else {
        toast.error('Campaign not found');
        navigate('/campaigns');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [id]);

  const updateStage = async (newStage: number) => {
    if (!id || !campaign) return;
    try {
      await updateDoc(doc(db, 'campaigns', id), { stage: newStage });
      toast.success(`Moved to Stage ${newStage}: ${getStageName(newStage)}`);
    } catch (error) {
      toast.error('Failed to update stage');
    }
  };

  if (loading) return <div className="animate-pulse font-mono text-xs p-8">LOADING_CAMPAIGN_DATA...</div>;
  if (!campaign) return null;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/campaigns')}
            className="text-muted-foreground hover:text-foreground -ml-2 h-8 font-condensed font-bold uppercase tracking-wider"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-2" />
            Back to Campaigns
          </Button>
          <div className="flex items-center gap-4">
            <h1 className="font-condensed text-[28px] font-extrabold tracking-tight uppercase">{campaign.name}</h1>
            <Badge variant="outline" className={`text-[9px] font-bold uppercase font-condensed ${getSlaColor(campaign.slaStatus)}`}>
              {campaign.slaStatus}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-[12px] font-medium">
            <span className="font-mono text-[11px] uppercase tracking-wider">ID: {campaign.id}</span>
            <span className="opacity-30">•</span>
            <span className="font-condensed uppercase tracking-wider">{campaign.country}, {campaign.city}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" className="border-border bg-card h-9 font-condensed font-bold tracking-wider text-muted-foreground hover:text-foreground">
            <MessageSquare className="h-4 w-4 mr-2" />
            Internal Chat
          </Button>
          <Button className="bg-gc-orange text-white hover:bg-gc-orange/90 h-9 font-condensed font-bold tracking-wider">
            Export Report
          </Button>
        </div>
      </div>

      {/* Stage Progress Bar */}
      <div className="bg-card border border-border rounded-lg p-5 relative overflow-hidden">
        <div className="absolute opacity-[0.02] pointer-events-none font-condensed text-[120px] font-black text-gc-orange right-[-20px] bottom-[-40px] leading-none tracking-[-8px] select-none">PROGRESS</div>
        <div className="flex items-center justify-between mb-5 relative z-10">
          <h2 className="text-[10px] font-bold uppercase tracking-[1.5px] text-muted-foreground/60 font-condensed">Workflow Progress</h2>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-muted-foreground mr-2">Stage {campaign.stage} of 18</span>
            <Select 
              value={campaign.stage?.toString()} 
              onValueChange={(val) => updateStage(parseInt(val))}
            >
              <SelectTrigger className="h-8 bg-secondary border border-border hover:border-gc-orange text-foreground font-condensed font-bold tracking-wider w-[180px] text-[11px] uppercase">
                <SelectValue placeholder="Select Stage" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border max-h-[300px]">
                {Array.from({ length: 18 }).map((_, i) => (
                  <SelectItem 
                    key={i + 1} 
                    value={(i + 1).toString()} 
                    className="font-condensed font-bold uppercase tracking-wider text-[11px]"
                  >
                    {i + 1}. {getStageName(i + 1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex gap-1 h-1.5 relative z-10">
          {Array.from({ length: 18 }).map((_, i) => (
            <div 
              key={i} 
              className={`flex-1 rounded-full transition-all duration-500 ${
                i + 1 < campaign.stage ? 'bg-emerald-500' : 
                i + 1 === campaign.stage ? 'bg-gc-orange shadow-[0_0_10px_rgba(232,99,12,0.4)]' : 
                'bg-border'
              }`}
            />
          ))}
        </div>
        
        <div className="grid grid-cols-6 mt-4 gap-2 relative z-10">
          {[1, 4, 8, 11, 14, 18].map((s) => (
            <div key={s} className={`text-[9px] uppercase font-condensed font-bold tracking-wider ${s === campaign.stage ? 'text-gc-orange' : 'text-muted-foreground/40'}`}>
              {s}. {getStageName(s)}
            </div>
          ))}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList className="bg-secondary/50 border border-border p-1 h-10">
          <TabsTrigger value="overview" className="text-[11.5px] font-bold font-condensed uppercase tracking-wider data-[state=active]:bg-card">Overview</TabsTrigger>
          <TabsTrigger value="influencers" className="text-[11.5px] font-bold font-condensed uppercase tracking-wider data-[state=active]:bg-card">Influencers</TabsTrigger>
          <TabsTrigger value="coverage" className="text-[11.5px] font-bold font-condensed uppercase tracking-wider data-[state=active]:bg-card">Posting Coverage</TabsTrigger>
          <TabsTrigger value="blockers" className="text-[11.5px] font-bold font-condensed uppercase tracking-wider data-[state=active]:bg-card">Blockers</TabsTrigger>
          <TabsTrigger value="audit" className="text-[11.5px] font-bold font-condensed uppercase tracking-wider data-[state=active]:bg-card">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-zinc-900/50 border-zinc-800 md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg font-medium">Campaign Brief & Objectives</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Objective</p>
                    <p className="text-sm">{campaign.objective}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Campaign Type</p>
                    <p className="text-sm">{campaign.type}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Platforms</p>
                    <div className="flex gap-2 mt-1">
                      {campaign.platforms?.map((p: string) => (
                        <Badge key={p} variant="secondary" className="bg-zinc-800 text-zinc-400 text-[10px]">{p}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Budget</p>
                    <p className="text-sm font-mono">{campaign.budget ? `$${campaign.budget.toLocaleString()}` : 'N/A'} ({campaign.budgetType || 'TBD'})</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-zinc-800">
                  <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-2">Deliverables</p>
                  <p className="text-sm text-zinc-300 leading-relaxed">{campaign.deliverables || 'No deliverables specified yet.'}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg font-medium">Operational Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <HealthItem label="Influencer Target" value={`0 / ${campaign.targetInfluencerCount}`} icon={Users} />
                <HealthItem label="Coverage Target" value={`0 / ${campaign.targetPostingCoverageCount}`} icon={FileText} />
                <HealthItem label="Visit Required" value={campaign.visitRequired ? 'YES' : 'NO'} icon={Calendar} />
                <HealthItem label="SLA Status" value={campaign.slaStatus} icon={Clock} status={campaign.slaStatus} />
                
                <div className="pt-4 mt-4 border-t border-zinc-800">
                  <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-3">Internal Owners</p>
                  <div className="flex -space-x-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-zinc-900 bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                        OP
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="influencers">
          <InfluencerWorkspace campaignId={campaign.id} />
        </TabsContent>
        
        <TabsContent value="coverage">
          <CoverageTab campaignId={campaign.id} />
        </TabsContent>

        <TabsContent value="blockers">
          <BlockerTab campaignId={campaign.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function HealthItem({ label, value, icon: Icon, status }: any) {
  return (
    <div className="flex items-center justify-between p-3 rounded-md bg-secondary/50 border border-border transition-colors hover:bg-secondary">
      <div className="flex items-center gap-3">
        <Icon className="h-3.5 w-3.5 text-muted-foreground/60" />
        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider font-condensed">{label}</span>
      </div>
      <span className={`font-mono text-[12px] font-bold ${status === 'Breached' ? 'text-rose-500' : status === 'At Risk' ? 'text-amber-500' : 'text-foreground'}`}>
        {value}
      </span>
    </div>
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

function getSlaColor(status: string) {
  switch (status) {
    case 'On Time': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500';
    case 'At Risk': return 'bg-amber-500/10 border-amber-500/20 text-amber-500';
    case 'Breached': return 'bg-rose-500/10 border-rose-500/20 text-rose-500';
    default: return 'bg-secondary border-border text-muted-foreground';
  }
}
