
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { 
  Globe, 
  ExternalLink, 
  Code, 
  FolderKanban,
  Star,
  Users,
  Search,
  Layout,
  LayoutGrid
} from "lucide-react";
import Link from 'next/link';

// Map icon names to Lucide components (similar to Projects page)
const iconMap: { [key: string]: React.ElementType } = {
  Layout,
  Code,
  FolderKanban,
};

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: 'Concept' | 'In progress' | 'Completed';
  is_public: boolean;
  icon_name: string | null;
  tech_stack: string[] | null;
  updated_at: string;
  user_id: string;
  profiles?: {
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
};

export default async function ShowcasePage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  const { data: projects, error } = await supabase
    .from('projects')
    .select('*, profiles(full_name, username, avatar_url)')
    .eq('is_public', true)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching public projects:', error);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Public Header - No Sidebar needed for the public view */}
      <nav className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-primary/10 p-1.5 rounded-lg border border-primary/20">
                <LayoutGrid className="h-5 w-5 text-primary" />
              </div>
              <span className="text-lg font-bold tracking-tight">CCC <span className="text-primary">Showcase</span></span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
                Log In
              </Link>
              <Link href="/login?tab=signup" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Discover What's Being <span className="text-primary italic">Built</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A public gallery of innovative projects, experiments, and tools created with Creator's Command Center.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full border border-secondary">
              <Globe className="h-3.5 w-3.5" />
              <span>{projects?.length || 0} Public Projects</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full border border-secondary">
              <Users className="h-3.5 w-3.5" />
              <span>Open for Collaboration</span>
            </div>
          </div>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects && projects.length > 0 ? (
            projects.map((project: Project) => (
              <div key={project.id} className="group relative flex flex-col rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/20">
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-primary/5 p-2.5 rounded-xl border border-primary/10 transition-colors group-hover:bg-primary/10">
                    {project.icon_name && iconMap[project.icon_name] ? (
                      (() => {
                        const Icon = iconMap[project.icon_name];
                        return <Icon className="h-6 w-6 text-primary" />;
                      })()
                    ) : (
                      <FolderKanban className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 hover:bg-secondary rounded-lg transition-colors" title="Star Project">
                      <Star className="h-4 w-4 text-muted-foreground hover:text-yellow-500" />
                    </button>
                    <button className="p-2 hover:bg-secondary rounded-lg transition-colors" title="View Source">
                      <Code className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                  {project.name}
                </h3>
                
                <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-grow">
                  {project.description || "No description provided."}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tech_stack?.map((tech, i) => (
                    <span key={i} className="px-2.5 py-1 bg-secondary text-[10px] font-bold uppercase tracking-wider rounded-md text-secondary-foreground border border-secondary-foreground/10">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-6 border-t mt-auto">
                  <div className="flex items-center gap-2">
                    {project.profiles?.avatar_url ? (
                      <img src={project.profiles.avatar_url} className="h-6 w-6 rounded-full object-cover" alt="Avatar" />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary to-blue-600" />
                    )}
                    <span className="text-xs font-medium text-muted-foreground">
                      {project.profiles?.full_name || project.profiles?.username || "Anonymous Creator"}
                    </span>
                  </div>
                  <button className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline transition-all">
                    View Details
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4 bg-secondary/20 rounded-3xl border-2 border-dashed">
              <Search className="h-12 w-12 text-muted-foreground mx-auto opacity-20" />
              <div>
                <h3 className="text-xl font-bold">No public projects yet</h3>
                <p className="text-muted-foreground">Check back later or start building your own!</p>
              </div>
              <Link href="/login" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
                Create a project
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/30 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Creator's Command Center. Built for makers, by makers.
          </p>
        </div>
      </footer>
    </div>
  );
}
