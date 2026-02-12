import { useRecords } from "@/hooks/use-scout-data";
import { CyberCard } from "@/components/ui/cyber-card";
import { CyberButton } from "@/components/ui/cyber-button";
import { Link } from "wouter";
import { Activity, Database, Trophy, Zap, ArrowRight, UploadCloud } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: records, isLoading } = useRecords();

  const totalMatches = records?.length || 0;
  const uniqueTeams = new Set(records?.map(r => r.teamNumber)).size;
  const recentMatches = records?.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5) || [];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-block px-3 py-1 bg-primary/10 border border-primary/30 text-primary text-xs font-mono uppercase tracking-widest"
          >
            Mission Control
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-black uppercase leading-tight bg-gradient-to-r from-foreground to-foreground/50 bg-clip-text text-transparent"
          >
            Scout <br />
            <span className="text-primary neon-text">Analyze</span> <br />
            Dominate
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-md font-body"
          >
            Advanced FRC robotics scouting system. Collect match data, visualize performance metrics, and execute winning strategies.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex gap-4"
          >
            <Link href="/scout">
              <CyberButton size="lg" icon={<Zap className="w-5 h-5" />}>
                Start Scouting
              </CyberButton>
            </Link>
            <Link href="/analysis">
              <CyberButton variant="ghost" size="lg" icon={<Activity className="w-5 h-5" />}>
                View Data
              </CyberButton>
            </Link>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <StatsCard 
            icon={<Database className="text-primary" />} 
            value={isLoading ? "..." : totalMatches} 
            label="Total Records" 
            delay={0.1}
          />
          <StatsCard 
            icon={<Trophy className="text-accent" />} 
            value={isLoading ? "..." : uniqueTeams} 
            label="Teams Tracked" 
            delay={0.2}
          />
          <StatsCard 
            icon={<UploadCloud className="text-purple-500" />} 
            value="LOCAL" 
            label="Data Source" 
            delay={0.3}
          />
          <StatsCard 
            icon={<Activity className="text-green-500" />} 
            value="ACTIVE" 
            label="System Status" 
            delay={0.4}
          />
        </div>
      </div>

      {/* Recent Activity */}
      <CyberCard title="Recent Transmissions" className="mt-12">
        {isLoading ? (
          <div className="h-40 flex items-center justify-center text-muted-foreground font-mono animate-pulse">
            LOADING DATA STREAMS...
          </div>
        ) : recentMatches.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground font-mono">
            NO DATA RECORDED. INITIATE SCOUTING PROTOCOL.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/50 text-xs font-mono uppercase text-muted-foreground">
                  <th className="p-4">Time</th>
                  <th className="p-4">Match</th>
                  <th className="p-4">Team</th>
                  <th className="p-4">Type</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="font-mono text-sm">
                {recentMatches.map((record) => (
                  <tr key={record.id} className="border-b border-border/10 hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-muted-foreground">
                      {new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4">#{record.matchNumber}</td>
                    <td className="p-4 text-primary font-bold">#{record.teamNumber}</td>
                    <td className="p-4">{record.matchType}</td>
                    <td className="p-4 text-right">
                      <Link href={`/analysis?team=${record.teamNumber}`}>
                        <button className="text-accent hover:text-accent/80 hover:underline flex items-center justify-end gap-1 ml-auto">
                          ANALYZE <ArrowRight className="w-3 h-3" />
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CyberCard>
    </div>
  );
}

function StatsCard({ icon, value, label, delay }: { icon: React.ReactNode, value: string | number, label: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="bg-card/50 border border-border/50 p-6 flex flex-col items-center justify-center text-center gap-2 hover:border-primary/50 transition-colors"
    >
      <div className="p-3 bg-background/50 rounded-full mb-2 border border-border/30">
        {icon}
      </div>
      <div className="text-3xl font-display font-bold">{value}</div>
      <div className="text-xs font-mono uppercase text-muted-foreground tracking-widest">{label}</div>
    </motion.div>
  );
}
