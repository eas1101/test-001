import { Link, useLocation } from "wouter";
import { useTheme } from "./theme-provider";
import { 
  Menu, X, Home, ClipboardList, BarChart2, 
  GitCompare, Settings, Hexagon, Terminal, Sun, Moon 
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", path: "/", icon: Home },
  { label: "Scout", path: "/scout", icon: ClipboardList },
  { label: "Analysis", path: "/analysis", icon: BarChart2 },
  { label: "Compare", path: "/compare", icon: GitCompare },
  { label: "Settings", path: "/settings", icon: Settings },
];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden font-body">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card/30 backdrop-blur-xl fixed inset-y-0 left-0 z-50">
        <div className="p-6 border-b border-border/50 flex items-center gap-3">
          <Hexagon className="w-8 h-8 text-primary animate-pulse" />
          <div>
            <h1 className="text-xl font-bold font-display tracking-widest text-primary">FRC SCOUT</h1>
            <p className="text-xs text-muted-foreground font-mono">V.2.0.4 SYSTEM ONLINE</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-none border-l-2 transition-all duration-300 group cursor-pointer font-mono uppercase tracking-wider",
                  location === item.path
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50 hover:border-muted-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", location === item.path && "animate-pulse")} />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border/50">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-full flex items-center justify-center gap-2 p-2 rounded bg-muted/20 hover:bg-primary/20 transition-colors border border-border/50 hover:border-primary/50"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="text-xs font-mono uppercase">Toggle Theme</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 inset-x-0 z-50 h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Hexagon className="w-6 h-6 text-primary" />
          <span className="font-display font-bold text-lg text-primary">FRC SCOUT</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-foreground hover:text-primary transition-colors"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-xl pt-20 px-6 md:hidden">
          <nav className="space-y-4">
            {NAV_ITEMS.map((item) => (
              <Link key={item.path} href={item.path}>
                <div 
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-4 text-xl font-display uppercase py-3 border-b border-border/30",
                    location === item.path ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  <item.icon className="w-6 h-6" />
                  {item.label}
                </div>
              </Link>
            ))}
            <div className="pt-8">
              <button
                onClick={() => {
                  setTheme(theme === 'dark' ? 'light' : 'dark');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 text-muted-foreground"
              >
                {theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
                Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0 min-h-screen relative overflow-x-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
             style={{ 
               backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
               backgroundSize: '40px 40px'
             }}
        />
        
        <div className="relative z-10 p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
