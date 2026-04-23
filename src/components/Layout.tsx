import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { 
  LayoutDashboard, 
  Layers, 
  PlusSquare, 
  LogOut, 
  Command,
  Bell,
  Search,
  Settings,
  Users,
  ShieldCheck,
  AlertTriangle,
  History,
  Shield,
  BarChart3,
  MessageSquare,
  FileText,
  CheckSquare,
  Sun,
  Moon,
  RefreshCw,
  Filter,
  Download
} from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export default function Layout() {
  const { user, logout, role } = useAuth();
  const location = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Layers, label: 'Campaigns', path: '/campaigns' },
    { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
    { icon: ShieldCheck, label: 'QA Review', path: '/qa' },
    { icon: AlertTriangle, label: 'Blockers', path: '/blockers' },
    { icon: Users, label: 'Community', path: '/community' },
  ];

  const adminItems = [
    { icon: FileText, label: 'Reporting', path: '/reporting' },
    { icon: MessageSquare, label: 'Templates', path: '/templates' },
    { icon: History, label: 'Audit Logs', path: '/audit' },
    { icon: Shield, label: 'Admin', path: '/admin' },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[212px] min-w-[212px] border-r border-border flex flex-col bg-sidebar relative overflow-hidden transition-colors duration-200">
        {/* Sidebar Glow Effect */}
        <div className="absolute -top-[70px] -right-[70px] w-[180px] height-[180px] rounded-full bg-[radial-gradient(circle,var(--sidebar-glow)_0%,transparent_70%)] pointer-events-none transition-all duration-200" />
        
        <div className="p-4 border-b border-border flex items-center gap-3 relative z-10">
          <div className="w-8.5 h-8.5 flex-shrink-0">
            <svg viewBox="0 0 34 34" fill="none" className="w-full h-full">
              <circle cx="13" cy="12" r="8.5" stroke="#E8630C" strokeWidth="2.8"/>
              <circle cx="13" cy="12" r="4" fill="#E8630C"/>
              <circle cx="22" cy="6" r="2.4" fill="#52358C"/>
              <path d="M5 22 Q5 30 13 30 Q19 30 21 27" stroke="#52358C" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
            </svg>
          </div>
          <div>
            <div className="font-condensed font-extrabold text-[15px] tracking-[0.6px] leading-[1.1]">TRYGC</div>
            <div className="text-[9px] font-semibold text-muted-foreground tracking-[1.8px] uppercase mt-0.5">Super Admin</div>
          </div>
        </div>

        <div className="font-condensed text-[8.5px] font-bold tracking-[0.8px] px-4 py-2.5 border-b border-border relative z-10">
          <span className="text-foreground">SPEAK. </span>
          <span className="text-gc-orange">CONNECT. </span>
          <span className="text-muted-foreground">IMPACT.</span>
        </div>
        
        <nav className="flex-1 py-4 space-y-1 relative z-10 overflow-y-auto scrollbar-hide">
          <div className="text-[9px] font-bold uppercase tracking-[1.4px] text-muted-foreground/60 px-4 py-1.5">Operations</div>
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`flex items-center gap-2.5 px-4 py-2.25 text-[12.5px] font-medium transition-all duration-200 border-l-2 ${
                location.pathname === item.path 
                  ? 'bg-gc-orange/10 text-foreground border-gc-orange' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent border-transparent'
              }`}
            >
              <item.icon className={`h-3.5 w-3.5 transition-colors ${location.pathname === item.path ? 'text-gc-orange' : ''}`} />
              {item.label}
            </Link>
          ))}

          {role === 'admin' && (
            <>
              <div className="text-[9px] font-bold uppercase tracking-[1.4px] text-muted-foreground/60 px-4 py-1.5 mt-4">System</div>
              {adminItems.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path}
                  className={`flex items-center gap-2.5 px-4 py-2.25 text-[12.5px] font-medium transition-all duration-200 border-l-2 ${
                    location.pathname === item.path 
                      ? 'bg-gc-orange/10 text-foreground border-gc-orange' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent border-transparent'
                  }`}
                >
                  <item.icon className={`h-3.5 w-3.5 transition-colors ${location.pathname === item.path ? 'text-gc-orange' : ''}`} />
                  {item.label}
                </Link>
              ))}
            </>
          )}
        </nav>
        
        <div className="p-3 border-t border-border bg-secondary/30 relative z-10">
          <div className="flex items-center gap-2.5 px-1 py-1.5 mb-2">
            <div className="w-7.5 h-7.5 rounded-full bg-gradient-to-br from-gc-purple to-gc-orange flex items-center justify-center text-[11px] font-extrabold text-white font-condensed flex-shrink-0">
              {user?.displayName?.split(' ').map(n => n[0]).join('') || 'U'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold truncate font-condensed">{user?.displayName}</span>
              <span className="text-[10px] text-muted-foreground truncate">{role}</span>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={logout}
            className="w-full justify-start gap-2.5 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-[11.5px] font-semibold"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border flex items-center justify-between px-5 bg-background transition-colors duration-200">
          <div>
            <div className="font-condensed text-[17px] font-extrabold tracking-[0.2px]">
              {navItems.find(i => i.path === location.pathname)?.label || adminItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.25">
              Campaign & influencer intelligence — KSA · UAE · Kuwait · Egypt
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.25 px-2.5 py-1.25 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10.5px] font-bold text-emerald-500 font-mono tracking-[0.2px]">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Data
            </div>
            
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-[11.5px] font-semibold border-border hover:border-gc-orange hover:text-foreground">
              <RefreshCw className="h-3 w-3" />
              Refresh
            </Button>
            
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-[11.5px] font-semibold border-border hover:border-gc-orange hover:text-foreground">
              <Filter className="h-3 w-3" />
              Filter
            </Button>

            <Button size="sm" className="h-8 gap-1.5 text-[11.5px] font-semibold bg-gc-orange hover:bg-gc-orange/90 text-white border-none">
              <Download className="h-3 w-3" />
              Export PDF
            </Button>

            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 rounded-full border-border hover:border-gc-orange hover:bg-gc-orange/10 group"
              onClick={() => document.documentElement.classList.toggle('dark')}
            >
              <Sun className="h-3.5 w-3.5 text-muted-foreground group-hover:text-gc-orange hidden dark:block" />
              <Moon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-gc-orange block dark:hidden" />
            </Button>

            <Button variant="outline" size="sm" className="h-8 px-2.5 font-condensed font-bold text-[11px] tracking-[0.5px] border-border hover:border-gc-orange">
              AR / EN
            </Button>
          </div>
        </header>
        
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 bg-background transition-colors duration-200">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
