'use client';

import { useState, useEffect } from "react";
import { 
  FolderKanban, 
  CheckSquare, 
  Library, 
  ArrowUpRight, 
  TrendingUp,
  Clock,
  Code,
  Layout,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [projects, setProjects] = useState<any[]>([]);
  const [habits, setHabits] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      const [projectsRes, habitsRes, assetsRes] = await Promise.all([
        supabase.from('projects').select('*').limit(3).order('updated_at', { ascending: false }),
        supabase.from('habits').select('*').limit(3).order('created_at', { ascending: false }),
        supabase.from('assets').select('*').limit(2).order('created_at', { ascending: false })
      ]);

      if (!projectsRes.error) setProjects(projectsRes.data);
      if (!habitsRes.error) setHabits(habitsRes.data);
      if (!assetsRes.error) setAssets(assetsRes.data);
      
      setLoading(false);
    };

    fetchData();

    // Set up real-time subscriptions
    const projectsChannel = supabase
      .channel('projects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        fetchData();
      })
      .subscribe();

    const habitsChannel = supabase
      .channel('habits-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'habits' }, () => {
        fetchData();
      })
      .subscribe();

    const assetsChannel = supabase
      .channel('assets-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assets' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(projectsChannel);
      supabase.removeChannel(habitsChannel);
      supabase.removeChannel(assetsChannel);
    };
  }, []);

  const iconMap: { [key: string]: any } = { Layout, Code, FolderKanban };

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, Maker!</h1>
        <p className="text-muted-foreground mt-2">
          Here's an overview of your day and projects.
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Project Overview */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-primary" />
                Projects
              </h2>
              <Link href="/projects" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                View all <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {projects.length === 0 ? (
                <p className="text-xs text-muted-foreground">No projects yet. Start building!</p>
              ) : (
                projects.map((project) => {
                  const Icon = iconMap[project.icon_name] || FolderKanban;
                  return (
                    <div key={project.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{project.name}</p>
                          <p className="text-xs text-muted-foreground">{project.status}</p>
                        </div>
                      </div>
                      {project.is_public && (
                        <span className="text-[10px] bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded font-medium">
                          Live
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Habits */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-primary" />
                Habits
              </h2>
              <Link href="/habits" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                Manage <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {habits.length === 0 ? (
                <p className="text-xs text-muted-foreground">No habits yet. Track your progress!</p>
              ) : (
                habits.map((habit) => (
                  <div key={habit.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-5 w-5 rounded border-2 border-muted-foreground/30 flex items-center justify-center">
                        {/* Status for today can be added here */}
                      </div>
                      <p className="text-sm font-medium">{habit.name}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <TrendingUp className="h-3 w-3 text-orange-500" />
                      {habit.streak}d streak
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Assets */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Library className="h-5 w-5 text-primary" />
                Recent Assets
              </h2>
              <Link href="/assets" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                Library <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {assets.length === 0 ? (
                <p className="text-xs text-muted-foreground">No assets yet. Upload something!</p>
              ) : (
                assets.map((asset) => (
                  <div key={asset.id} className="p-3 rounded-lg bg-muted/50 border border-dashed border-border flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Clock className="h-3 w-3" /> {new Date(asset.created_at).toLocaleDateString()}
                    </div>
                    <p className="text-sm font-medium">{asset.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{asset.type} • {asset.size}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats/Inspiration Section */}
      <section className="mt-4 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-8 border border-primary/10">
        <div className="max-w-2xl">
          <h3 className="text-xl font-bold mb-2">Keep building, Maker.</h3>
          <p className="text-muted-foreground leading-relaxed">
            "Software is a great combination between artistry and engineering. Every piece of code you write brings you closer to your goal."
          </p>
          <div className="flex gap-4 mt-6">
            <Link href="/projects" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
              New Project
            </Link>
            <Link href="/assets" className="border border-primary/20 bg-primary/5 text-primary px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/10">
              Upload Asset
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
