import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'campaigns'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCampaigns(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const filteredCampaigns = campaigns.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-condensed text-[24px] font-extrabold tracking-tight uppercase">Campaigns</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">Manage and track the full lifecycle of all influencer campaigns.</p>
        </div>
        <Link to="/campaigns/new">
          <Button className="bg-gc-orange text-white hover:bg-gc-orange/90 h-9 font-condensed font-bold tracking-wider">
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input 
            placeholder="Search by name, client, or ID..." 
            className="pl-10 bg-card border-border h-9 text-[12.5px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="border-border bg-card text-muted-foreground h-9 font-condensed font-bold">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Campaign Details</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Current Stage</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Status</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Progress</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Timeline</TableHead>
              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCampaigns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground/40 font-mono text-[11px]">
                  NO CAMPAIGNS FOUND
                </TableCell>
              </TableRow>
            ) : (
              filteredCampaigns.map((campaign) => (
                <TableRow key={campaign.id} className="border-border hover:bg-secondary/30 transition-colors group">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-[12.5px] font-condensed">{campaign.name}</span>
                      <span className="text-[10px] text-muted-foreground font-mono uppercase mt-0.5 tracking-tight">ID: {campaign.id.slice(0, 8)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-gc-orange animate-pulse" />
                      <span className="text-[11.5px] font-medium">{campaign.stage}. {getStageName(campaign.stage)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {campaign.blockerStatus && (
                        <Badge variant="outline" className="bg-rose-500/10 border-rose-500/20 text-rose-500 text-[9px] font-bold uppercase font-condensed">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Blocked
                        </Badge>
                      )}
                      <Badge variant="outline" className={`text-[9px] font-bold uppercase font-condensed ${getSlaColor(campaign.slaStatus)}`}>
                        {campaign.slaStatus}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 w-32">
                      <div className="flex justify-between text-[9px] text-muted-foreground uppercase font-condensed font-bold">
                        <span>Coverage</span>
                        <span>0%</span>
                      </div>
                      <div className="h-1.25 w-full bg-border rounded-full overflow-hidden">
                        <div className="h-full bg-gc-orange w-0" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-[11.5px] text-foreground font-medium">{campaign.startDate}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-tight font-condensed">to {campaign.endDate}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/campaigns/${campaign.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-accent">
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:bg-accent">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-card border-border">
                          <DropdownMenuItem className="text-[11.5px] font-medium">Edit Details</DropdownMenuItem>
                          <DropdownMenuItem className="text-[11.5px] font-medium">View Audit Log</DropdownMenuItem>
                          <DropdownMenuItem className="text-[11.5px] font-medium text-rose-500">Archive</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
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
