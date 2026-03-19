
'use client';

import { useState, useEffect } from "react";
import { 
  User, 
  Mail, 
  Shield, 
  Bell, 
  LogOut, 
  Save, 
  Loader2,
  Trash2,
  Lock
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState({
    full_name: "",
    username: "",
    avatar_url: ""
  });

  useEffect(() => {
    async function getProfile() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        // In a real app, you'd fetch from a 'profiles' table
        // For now, we'll use user metadata or default values
        setProfile({
          full_name: user.user_metadata?.full_name || "",
          username: user.user_metadata?.username || user.email?.split('@')[0] || "",
          avatar_url: user.user_metadata?.avatar_url || ""
        });
      }
      setLoading(false);
    }
    getProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const { error } = await supabase.auth.updateUser({
      data: { 
        full_name: profile.full_name,
        username: profile.username
      }
    });

    if (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile.");
    } else {
      alert("Profile updated successfully!");
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      <div className="grid gap-8">
        {/* Profile Section */}
        <section className="bg-card rounded-xl border shadow-sm overflow-hidden">
          <div className="border-b bg-muted/30 px-6 py-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Profile Information
            </h2>
          </div>
          <form onSubmit={handleUpdateProfile} className="p-6 space-y-6">
            <div className="flex items-center gap-6">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center border-2 border-dashed border-primary/20 relative group overflow-hidden">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-10 w-10 text-primary/40" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                  <span className="text-[10px] text-white font-bold uppercase">Change</span>
                </div>
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="font-bold">{profile.full_name || "New User"}</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input 
                    className="w-full rounded-lg border bg-background pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={profile.full_name}
                    onChange={e => setProfile({...profile, full_name: e.target.value})}
                    placeholder="Enter your full name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">@</span>
                  <input 
                    className="w-full rounded-lg border bg-background pl-8 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={profile.username}
                    onChange={e => setProfile({...profile, username: e.target.value})}
                    placeholder="username"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </button>
            </div>
          </form>
        </section>

        {/* Security Section */}
        <section className="bg-card rounded-xl border shadow-sm overflow-hidden">
          <div className="border-b bg-muted/30 px-6 py-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security
            </h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-sm">Email Address</h3>
                <p className="text-xs text-muted-foreground">Your primary email address is <span className="text-foreground font-medium">{user?.email}</span></p>
              </div>
              <div className="flex items-center gap-2 px-2 py-1 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-[10px] font-bold">
                <Shield className="h-3 w-3" /> VERIFIED
              </div>
            </div>
            
            <div className="flex items-center justify-between border-t pt-6">
              <div className="space-y-1">
                <h3 className="font-bold text-sm">Change Password</h3>
                <p className="text-xs text-muted-foreground">Last changed 3 months ago</p>
              </div>
              <button className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                Update Password
              </button>
            </div>
          </div>
        </section>

        {/* Dangerous Area */}
        <section className="bg-card rounded-xl border border-red-500/20 shadow-sm overflow-hidden">
          <div className="border-b bg-red-500/5 px-6 py-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-red-500">
              <Trash2 className="h-5 w-5" />
              Danger Zone
            </h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-sm">Sign Out</h3>
                <p className="text-xs text-muted-foreground">Log out from this device.</p>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 border border-red-500/20 text-red-500 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
            
            <div className="flex items-center justify-between border-t pt-6">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-red-500">Delete Account</h3>
                <p className="text-xs text-muted-foreground">Permanently delete your account and all data.</p>
              </div>
              <button className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                Delete Account
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
