import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  Shield, 
  User, 
  Settings, 
  Search,
  MoreVertical,
  CheckCircle2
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { toast } from 'sonner';

export default function Admin() {
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const updateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
      toast.success(`Role updated to ${newRole}`);
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-condensed text-[24px] font-extrabold tracking-tight uppercase">Admin Control Center</h1>
        <p className="text-[11px] text-muted-foreground mt-0.5">Manage user permissions and system configuration.</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input 
            placeholder="Search users..." 
            className="pl-10 bg-card border-border h-9 text-[12.5px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">User</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Email</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Current Role</TableHead>
              <TableHead className="text-muted-foreground/60 font-condensed text-[10px] uppercase tracking-[1px] py-3">Manage Role</TableHead>
              <TableHead className="text-right font-condensed text-[10px] uppercase tracking-[1px] py-3"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="border-border hover:bg-secondary/30 transition-colors group">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-secondary border border-border flex items-center justify-center overflow-hidden">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="h-4 w-4 text-muted-foreground/60" />
                      )}
                    </div>
                    <span className="font-bold text-[12.5px] font-condensed uppercase tracking-tight">{user.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-[11.5px] text-muted-foreground font-medium">{user.email}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`text-[9px] font-bold uppercase font-condensed ${user.role === 'admin' ? 'border-emerald-500/50 text-emerald-500 bg-emerald-500/10' : 'border-border text-muted-foreground bg-secondary'}`}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Select 
                    defaultValue={user.role} 
                    onValueChange={(value) => updateRole(user.id, value)}
                  >
                    <SelectTrigger className="w-[150px] h-8 bg-secondary/50 border-border text-[11px] font-bold uppercase font-condensed">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border text-foreground">
                      <SelectItem value="admin" className="text-[11px] font-bold uppercase font-condensed">Admin</SelectItem>
                      <SelectItem value="Ops Lead" className="text-[11px] font-bold uppercase font-condensed">Ops Lead</SelectItem>
                      <SelectItem value="Ops Exec" className="text-[11px] font-bold uppercase font-condensed">Ops Exec</SelectItem>
                      <SelectItem value="Viewer" className="text-[11px] font-bold uppercase font-condensed">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
