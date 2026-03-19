'use client';

import { useState, useEffect } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Lock, 
  Globe,
  Layout,
  Code,
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  X,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

// Define the Project type based on your database schema
type Project = {
  id: string;
  name: string;
  description: string | null;
  status: 'Concept' | 'In progress' | 'Completed';
  is_public: boolean;
  icon_name: string | null;
  tech_stack: string[] | null;
  updated_at: string;
};

// Map icon names to Lucide components
const iconMap: { [key: string]: React.ElementType } = {
  Layout,
  Code,
  FolderKanban,
  Default: FolderKanban,
};

const statusColors = {
  "In progress": "text-blue-500 bg-blue-500/10 border-blue-500/20",
  "Concept": "text-orange-500 bg-orange-500/10 border-orange-500/20",
  "Completed": "text-green-500 bg-green-500/10 border-green-500/20",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    status: "Concept" as const,
    is_public: false,
    tech_stack: ""
  });

  const fetchProjects = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching projects:', error);
    } else {
      setProjects(data as Project[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('projects').insert({
      user_id: user.id,
      name: newProject.name,
      description: newProject.description,
      status: newProject.status,
      is_public: newProject.is_public,
      tech_stack: newProject.tech_stack.split(',').map(s => s.trim()).filter(s => s !== ""),
      icon_name: 'Layout' // Default icon
    });

    if (error) {
      console.error('Error creating project:', error);
    } else {
      setIsModalOpen(false);
      setNewProject({ name: "", description: "", status: "Concept", is_public: false, tech_stack: "" });
      fetchProjects();
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting project:', error);
    } else {
      fetchProjects();
    }
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage your creations and choose what the world sees.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </header>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-xl border bg-card p-6 shadow-lg animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Add New Project</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-md p-1 hover:bg-accent text-muted-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Project Name</label>
                <input 
                  required
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="e.g. Creator's Command Center"
                  value={newProject.name}
                  onChange={e => setNewProject({...newProject, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea 
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[100px]"
                  placeholder="What is this project about?"
                  value={newProject.description}
                  onChange={e => setNewProject({...newProject, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <select 
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={newProject.status}
                    onChange={e => setNewProject({...newProject, status: e.target.value as any})}
                  >
                    <option value="Concept">Concept</option>
                    <option value="In progress">In progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Visibility</label>
                  <div className="flex items-center gap-4 h-10 px-3 border rounded-lg bg-background">
                    <label className="flex items-center gap-2 cursor-pointer text-xs">
                      <input 
                        type="checkbox" 
                        className="rounded border-muted-foreground/30 text-primary focus:ring-primary/20"
                        checked={newProject.is_public}
                        onChange={e => setNewProject({...newProject, is_public: e.target.checked})}
                      />
                      Make Public
                    </label>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex justify-between">
                  <span>Tech Stack</span>
                  <span className="text-[10px] uppercase">Comma separated</span>
                </label>
                <input 
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="e.g. Next.js, TypeScript, Tailwind"
                  value={newProject.tech_stack}
                  onChange={e => setNewProject({...newProject, tech_stack: e.target.value})}
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-lg border py-2.5 text-sm font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects..."
            className="w-full rounded-lg border bg-card pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium hover:bg-accent">
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Project Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {filteredProjects.map((project) => {
              const IconComponent = iconMap[project.icon_name || 'Default'] || FolderKanban;
              return (
                <div key={project.id} className="group relative flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:shadow-md">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      {project.is_public ? (
                        <div className="flex items-center gap-1.5 rounded-full border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-bold text-green-500">
                          <Globe className="h-3 w-3" /> PUBLIC
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded-full border border-muted bg-muted/50 px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                        <Lock className="h-3 w-3" /> PRIVATE
                      </div>
                    )}
                    <button 
                      onClick={() => handleDeleteProject(project.id)}
                      className="rounded-md p-1 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button className="rounded-md p-1 hover:bg-accent">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{project.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-4 border-t flex flex-col gap-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech_stack?.map((t) => (
                        <span key={t} className="text-[10px] font-medium bg-muted px-2 py-0.5 rounded text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className={cn(
                        "flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-medium",
                        statusColors[project.status]
                      )}>
                        {project.status === "Completed" ? <CheckCircle2 className="h-3 w-3" /> : 
                         project.status === "In progress" ? <Clock className="h-3 w-3" /> : 
                         <AlertCircle className="h-3 w-3" />}
                        {project.status}
                      </div>
                      <span className="text-muted-foreground italic">Updated: {new Date(project.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Empty State / Add Card */}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/20 p-8 transition-colors hover:border-primary/50 hover:bg-primary/5 group"
            >
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                <Plus className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
              </div>
              <p className="font-semibold text-sm">Add New Project</p>
              <p className="text-xs text-muted-foreground mt-1 text-center">
                Start a new adventure and record your progress.
              </p>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
