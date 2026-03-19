'use client';

import { useState, useEffect } from "react";
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  TrendingUp, 
  Calendar as CalendarIcon,
  Flame,
  History,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

type Habit = {
  id: string;
  name: string;
  category: string | null;
  color: string | null;
  streak: number;
};

type HabitWithStatus = Habit & {
  completedToday: boolean;
  history: boolean[]; // Last 7 days
};

const CATEGORIES = ["Development", "Health", "Learning", "Mindfulness", "Finance", "Other"];
const COLORS = [
  { name: "Blue", value: "bg-blue-500" },
  { name: "Green", value: "bg-green-500" },
  { name: "Purple", value: "bg-purple-500" },
  { name: "Orange", value: "bg-orange-500" },
  { name: "Pink", value: "bg-pink-500" },
];

export default function HabitsPage() {
  const [habits, setHabits] = useState<HabitWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: "",
    category: "Development",
    color: "bg-blue-500"
  });

  const fetchHabits = async () => {
    setLoading(true);
    
    // 1. Fetch all habits for the user
    const { data: habitsData, error: habitsError } = await supabase
      .from('habits')
      .select('*')
      .order('created_at', { ascending: true });

    if (habitsError) {
      console.error('Error fetching habits:', habitsError);
      setLoading(false);
      return;
    }

    // 2. Fetch logs for the last 7 days to calculate history and today's status
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 6);
    
    const { data: logsData, error: logsError } = await supabase
      .from('habit_logs')
      .select('habit_id, completed_at')
      .gte('completed_at', sevenDaysAgo.toISOString().split('T')[0]);

    if (logsError) {
      console.error('Error fetching logs:', logsError);
    }

    // 3. Combine data
    const todayStr = today.toISOString().split('T')[0];
    
    const processedHabits: HabitWithStatus[] = (habitsData || []).map(habit => {
      const habitLogs = logsData?.filter(log => log.habit_id === habit.id) || [];
      
      // Check if completed today
      const completedToday = habitLogs.some(log => log.completed_at === todayStr);
      
      // Generate 7-day history array (true/false)
      const history = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(sevenDaysAgo);
        d.setDate(d.getDate() + i);
        const dateStr = d.toISOString().split('T')[0];
        return habitLogs.some(log => log.completed_at === dateStr);
      });

      return {
        ...habit,
        completedToday,
        history
      };
    });

    setHabits(processedHabits);
    setLoading(false);
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('habits').insert({
      user_id: user.id,
      name: newHabit.name,
      category: newHabit.category,
      color: newHabit.color
    });

    if (error) {
      console.error('Error creating habit:', error);
    } else {
      setIsModalOpen(false);
      setNewHabit({ name: "", category: "Development", color: "bg-blue-500" });
      fetchHabits();
    }
  };

  const handleDeleteHabit = async (id: string) => {
    if (!confirm("Are you sure you want to delete this habit? All history will be lost.")) return;

    const { error } = await supabase
      .from('habits')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting habit:', error);
    } else {
      fetchHabits();
    }
  };

  const toggleHabit = async (habitId: string, currentlyCompleted: boolean) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Optimistic UI update
    setHabits(current => current.map(h => {
      if (h.id === habitId) {
        const newHistory = [...h.history];
        newHistory[6] = !currentlyCompleted; // Update today's slot in history
        return { 
          ...h, 
          completedToday: !currentlyCompleted,
          history: newHistory,
          streak: currentlyCompleted ? Math.max(0, h.streak - 1) : h.streak + 1
        };
      }
      return h;
    }));

    if (currentlyCompleted) {
      // Uncheck: Delete log
      await supabase
        .from('habit_logs')
        .delete()
        .match({ habit_id: habitId, completed_at: todayStr });
        
      // Decrease streak
      const habit = habits.find(h => h.id === habitId);
      if (habit) {
        await supabase.from('habits').update({ streak: Math.max(0, habit.streak - 1) }).eq('id', habitId);
      }
    } else {
      // Check: Insert log
      await supabase
        .from('habit_logs')
        .insert({ habit_id: habitId, completed_at: todayStr });
        
      // Increase streak
      const habit = habits.find(h => h.id === habitId);
      if (habit) {
        await supabase.from('habits').update({ streak: habit.streak + 1 }).eq('id', habitId);
      }
    }
  };

  // Calculate stats
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);
  const completedTodayCount = habits.filter(h => h.completedToday).length;
  const totalHabits = habits.length;
  const consistency = totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0;

  return (
    <div className="flex flex-col gap-8 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Habits</h1>
          <p className="text-muted-foreground mt-1">
            Stay consistent and reach your goals, one step at a time.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Habit
        </button>
      </header>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-lg animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Add New Habit</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-md p-1 hover:bg-accent text-muted-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Habit Name</label>
                <input 
                  required
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="e.g. 30 mins Coding"
                  value={newHabit.name}
                  onChange={e => setNewHabit({...newHabit, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select 
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={newHabit.category}
                  onChange={e => setNewHabit({...newHabit, category: e.target.value})}
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Color</label>
                <div className="flex gap-3 h-10 items-center">
                  {COLORS.map(color => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setNewHabit({...newHabit, color: color.value})}
                      className={cn(
                        "h-6 w-6 rounded-full border-2 transition-all",
                        color.value,
                        newHabit.color === color.value ? "border-white scale-110 shadow-sm" : "border-transparent opacity-60 hover:opacity-100"
                      )}
                    />
                  ))}
                </div>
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
                  Create Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Best Streak</p>
            <p className="text-2xl font-bold tracking-tight">{bestStreak} Days</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Completed Today</p>
            <p className="text-2xl font-bold tracking-tight">{completedTodayCount} / {totalHabits}</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Consistency</p>
            <p className="text-2xl font-bold tracking-tight">{consistency}%</p>
          </div>
        </div>
      </div>

      {/* Week Overview Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            Last 7 Days
          </h2>
        </div>
      </div>

      {/* Habit List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : habits.length === 0 ? (
          <button className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/20 p-6 transition-colors hover:border-primary/50 hover:bg-primary/5 group">
            <Plus className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
            <span className="font-semibold text-sm">Add a new daily habit</span>
          </button>
        ) : (
          habits.map((habit) => (
            <div key={habit.id} className="group relative flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-sm transition-all hover:border-primary/30">
              <div className="flex items-center gap-4 md:w-1/4">
                <button 
                  onClick={() => toggleHabit(habit.id, habit.completedToday)}
                  className={cn(
                    "h-10 w-10 rounded-lg border-2 flex items-center justify-center transition-all",
                    habit.completedToday 
                      ? "bg-primary border-primary text-primary-foreground" 
                      : "border-muted-foreground/30 hover:border-primary/50"
                  )}
                >
                  {habit.completedToday ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6 text-muted-foreground/30" />}
                </button>
                <div>
                  <h3 className="font-bold text-base">{habit.name}</h3>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">
                    {habit.category || 'General'}
                  </span>
                </div>
              </div>

              {/* Week History Dots */}
              <div className="flex flex-1 items-center justify-center gap-2 md:gap-4 px-4 py-2 bg-muted/30 rounded-lg">
                {habit.history.map((done, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
                  
                  return (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <span className="text-[10px] text-muted-foreground font-medium">
                        {dayName}
                      </span>
                      <div className={cn(
                        "h-3 w-3 rounded-full transition-all",
                        done ? (habit.color || "bg-primary") : "bg-muted-foreground/20 border"
                      )} />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6 md:w-1/4">
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <Flame className={cn("h-4 w-4", habit.streak > 0 ? "text-orange-500" : "text-muted-foreground")} />
                  {habit.streak}
                  <span className="text-xs font-normal text-muted-foreground">days</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleDeleteHabit(habit.id)}
                    className="rounded-md p-1.5 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button className="rounded-md p-1.5 hover:bg-accent text-muted-foreground">
                    <History className="h-4 w-4" />
                  </button>
                  <button className="rounded-md p-1.5 hover:bg-accent text-muted-foreground">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
