import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, addDoc, updateDoc, doc, deleteDoc, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { 
  CheckCircle2, 
  Circle, 
  Plus, 
  Search,
  Calendar,
  User,
  MoreVertical,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

export default function Tasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium', dueDate: '' });
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, priority, dueDate

  useEffect(() => {
    // We fetch without sorting, and apply client-side sorting so we don't need complex Firebase indexes
    const unsubscribe = onSnapshot(collection(db, 'tasks'), (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const getSortedTasks = () => {
    return [...tasks].sort((a, b) => {
      if (a.status === 'Completed' && b.status !== 'Completed') return 1;
      if (a.status !== 'Completed' && b.status === 'Completed') return -1;

      switch (sortBy) {
        case 'priority':
          const pVals = { High: 3, Medium: 2, Low: 1 };
          return (pVals[b.priority as keyof typeof pVals] || 0) - (pVals[a.priority as keyof typeof pVals] || 0);
        case 'dueDate':
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  };

  const addTask = async () => {
    if (!newTask.title) return;
    try {
      await addDoc(collection(db, 'tasks'), {
        ...newTask,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        createdBy: auth.currentUser?.displayName || 'System'
      });
      toast.success('Task created');
      setIsAdding(false);
      setNewTask({ title: '', description: '', priority: 'Medium', dueDate: '' });
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const toggleTask = async (task: any) => {
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        status: task.status === 'Completed' ? 'Pending' : 'Completed'
      });
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-condensed text-[24px] font-extrabold tracking-tight uppercase">Daily Operations Queue</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">Manage internal follow-ups and critical campaign tasks.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[160px] h-9 bg-secondary/50 border-border text-[11px] font-condensed font-bold uppercase tracking-wider">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest" className="font-condensed font-bold text-[11px] uppercase tracking-wider">Newest First</SelectItem>
              <SelectItem value="oldest" className="font-condensed font-bold text-[11px] uppercase tracking-wider">Oldest First</SelectItem>
              <SelectItem value="dueDate" className="font-condensed font-bold text-[11px] uppercase tracking-wider">Due Date</SelectItem>
              <SelectItem value="priority" className="font-condensed font-bold text-[11px] uppercase tracking-wider">Priority (High to Low)</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setIsAdding(true)} className="bg-gc-orange text-white hover:bg-gc-orange/90 h-9 font-condensed font-bold tracking-wider">
            <Plus className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </div>
      </div>

      {isAdding && (
        <Card className="bg-card border-border">
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase font-condensed text-muted-foreground">Task Title</Label>
              <Input 
                value={newTask.title} 
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                placeholder="e.g. Follow up with @influencer for coverage"
                className="bg-secondary/50 border-border h-10 text-[12.5px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase font-condensed text-muted-foreground">Priority</Label>
                <Select value={newTask.priority} onValueChange={(val) => setNewTask({...newTask, priority: val})}>
                  <SelectTrigger className="h-10 bg-secondary/50 border-border text-[12.5px]">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase font-condensed text-muted-foreground">Due Date</Label>
                <Input 
                  type="date"
                  value={newTask.dueDate} 
                  onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                  className="bg-secondary/50 border-border h-10 text-[12.5px] [color-scheme:dark]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setIsAdding(false)} className="font-condensed font-bold uppercase tracking-wider h-9">Cancel</Button>
              <Button onClick={addTask} className="bg-gc-orange text-white hover:bg-gc-orange/90 font-condensed font-bold uppercase tracking-wider h-9">Add Task</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2.5">
        {tasks.length === 0 ? (
          <div className="py-24 text-center text-muted-foreground/40 font-mono text-[11px] border-2 border-dashed border-border rounded-lg">
            NO TASKS IN QUEUE
          </div>
        ) : (
          getSortedTasks().map((task) => (
            <Card key={task.id} className={`bg-card border-border transition-all hover:border-gc-orange/30 ${task.status === 'Completed' ? 'opacity-50' : ''}`}>
              <CardContent className="p-3.5 flex items-center gap-4">
                <button 
                  onClick={() => toggleTask(task)}
                  className="flex-shrink-0 text-muted-foreground/40 hover:text-gc-orange transition-colors"
                >
                  {task.status === 'Completed' ? (
                    <CheckCircle2 className="h-5.5 w-5.5 text-emerald-500" />
                  ) : (
                    <Circle className="h-5.5 w-5.5" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-[13px] font-bold font-condensed uppercase tracking-tight ${task.status === 'Completed' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase flex items-center gap-1 tracking-tight">
                      <User className="h-3 w-3" />
                      {task.createdBy}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono uppercase flex items-center gap-1 tracking-tight">
                      <Clock className="h-3 w-3" />
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                    {task.dueDate && (
                      <span className={`text-[10px] font-mono uppercase flex items-center gap-1 tracking-tight ${
                        new Date(task.dueDate) < new Date() && task.status !== 'Completed' 
                          ? 'text-rose-500 font-bold' 
                          : 'text-muted-foreground'
                      }`}>
                        <Calendar className="h-3 w-3" />
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className={`text-[9px] font-bold uppercase font-condensed border-border ${
                  task.priority === 'High' ? 'text-amber-500 bg-amber-500/10' : 
                  task.priority === 'Medium' ? 'text-blue-500 bg-blue-500/10' : 
                  'text-muted-foreground bg-secondary'
                }`}>
                  {task.priority || 'Medium'}
                </Badge>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
