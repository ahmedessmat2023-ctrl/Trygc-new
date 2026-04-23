import React, { useEffect, useState } from 'react';
import { collectionGroup, onSnapshot, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Search,
  Filter,
  MessageSquare,
  ArrowUpCircle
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
import { toast } from 'sonner';

export default function Blockers() {
  const [blockers, setBlockers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(
      collectionGroup(db, 'blockers'), 
      where('status', '==', 'Active')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBlockers(snapshot.docs.map(doc => ({ 
        id: doc.id, 
        path: doc.ref.path,
        ...doc.data() 
      })));
    });
    return unsubscribe;
  }, []);

  const resolveBlocker = async (path: string) => {
    try {
      await updateDoc(doc(db, path), {
        status: 'Resolved',
        resolvedAt: new Date().toISOString()
      });
      toast.success('Blocker marked as resolved');
    } catch (error) {
      toast.error('Failed to resolve blocker');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-condensed text-[24px] font-extrabold tracking-tight uppercase">Blockers & Escalations</h1>
        <p className="text-[11px] text-muted-foreground mt-0.5">Monitor and resolve critical issues preventing campaign progress.</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input 
            placeholder="Search by issue or campaign..." 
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
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Issue</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Campaign</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Severity</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Reported</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {blockers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground/40 font-mono text-[11px]">
                  NO ACTIVE BLOCKERS REPORTED
                </TableCell>
              </TableRow>
            ) : (
              blockers.map((blocker) => (
                <TableRow key={blocker.id} className="border-border hover:bg-secondary/30 transition-colors group">
                  <TableCell>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={`h-4 w-4 mt-0.5 ${getSeverityColor(blocker.severity)}`} />
                      <div className="flex flex-col">
                        <span className="font-bold text-[12.5px] font-condensed">{blocker.issue}</span>
                        <span className="text-[10px] text-muted-foreground font-mono tracking-tight">ID: {blocker.id}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-[11.5px] text-muted-foreground font-medium">Campaign ID: {blocker.path.split('/')[1]}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[9px] font-bold uppercase font-condensed ${getSeverityBadge(blocker.severity)}`}>
                      {blocker.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(blocker.reportedAt).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10 font-condensed font-bold uppercase tracking-wider"
                        onClick={() => resolveBlocker(blocker.path)}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Resolve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 text-muted-foreground hover:text-foreground hover:bg-accent font-condensed font-bold uppercase tracking-wider"
                      >
                        <ArrowUpCircle className="h-4 w-4 mr-1" />
                        Escalate
                      </Button>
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

function getSeverityColor(severity: string) {
  switch (severity) {
    case 'Critical': return 'text-rose-500';
    case 'High': return 'text-amber-500';
    case 'Medium': return 'text-yellow-500';
    default: return 'text-muted-foreground';
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case 'Critical': return 'border-rose-500/50 text-rose-500 bg-rose-500/10';
    case 'High': return 'border-amber-500/50 text-amber-500 bg-amber-500/10';
    case 'Medium': return 'border-yellow-500/50 text-yellow-500 bg-yellow-500/10';
    default: return 'border-border text-muted-foreground bg-secondary';
  }
}
