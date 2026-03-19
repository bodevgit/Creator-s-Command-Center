"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Library, 
  Settings,
  ExternalLink,
  Plus,
  LogOut,
  ChevronUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Habits", href: "/habits", icon: CheckSquare },
  { name: "Asset Library", href: "/assets", icon: Library },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <div className="flex h-full w-64 flex-col border-r bg-card text-card-foreground">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            C
          </div>
          <span>CCC</span>
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <nav className="flex flex-1 flex-col gap-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                  isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        <div className="mt-auto flex flex-col gap-2 pt-4 border-t relative">
          {isAddMenuOpen && (
            <div className="absolute bottom-full left-0 w-full mb-2 bg-card border rounded-lg shadow-xl p-1 animate-in slide-in-from-bottom-2 duration-200">
              <Link 
                href="/projects" 
                onClick={() => setIsAddMenuOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              >
                <FolderKanban className="h-4 w-4" />
                New Project
              </Link>
              <Link 
                href="/habits" 
                onClick={() => setIsAddMenuOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              >
                <CheckSquare className="h-4 w-4" />
                New Habit
              </Link>
              <Link 
                href="/assets" 
                onClick={() => setIsAddMenuOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              >
                <Library className="h-4 w-4" />
                Upload Asset
              </Link>
            </div>
          )}
          
          <Link
            href="/showcase"
            target="_blank"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <ExternalLink className="h-4 w-4" />
            Live Showcase
          </Link>
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
              pathname === "/settings" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
            )}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
          <button 
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-all hover:opacity-90",
              isAddMenuOpen && "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
          >
            <div className="flex items-center gap-3">
              <Plus className="h-4 w-4" />
              New Item
            </div>
            <ChevronUp className={cn("h-3 w-3 transition-transform", isAddMenuOpen && "rotate-180")} />
          </button>
        </div>
      </div>
    </div>
  );
}
