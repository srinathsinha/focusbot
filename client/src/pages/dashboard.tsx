import { useQuery } from "@tanstack/react-query";
import type { Task, Note } from "@shared/schema";
import Sidebar from "@/components/sidebar";
import StatsCards from "@/components/stats-cards";
import TodaysTasks from "@/components/todays-tasks";
import WhatsAppConversation from "@/components/whatsapp-conversation";
import AnalyticsCharts from "@/components/analytics-charts";
import RecentNotes from "@/components/recent-notes";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: notes = [] } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  const { data: taskStats = { completed: 0, pending: 0, streak: 0 } } = useQuery<{ completed: number; pending: number; streak: number }>({
    queryKey: ["/api/tasks/stats"],
  });

  const handleTestWhatsApp = async () => {
    try {
      await apiRequest("POST", "/api/whatsapp/test", {
        message: "🚀 Time to focus. Here's your task list ready!"
      });
      toast({
        title: "Test message sent!",
        description: "Check the WhatsApp conversation below.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const pendingTasks = tasks.filter(task => task.status === "pending");

  return (
    <div className="flex h-screen" data-testid="dashboard-layout">
      <Sidebar />
      
      <main className="flex-1 overflow-auto" data-testid="main-content">
        {/* Header */}
        <header className="bg-card border-b border-border px-8 py-6" data-testid="header">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="greeting">
                Good afternoon! 👋
              </h2>
              <p className="text-muted-foreground" data-testid="header-subtitle">
                Here's your productivity overview for today
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-muted/50 rounded-lg px-4 py-2" data-testid="focus-summary">
                <div className="text-sm text-muted-foreground">Today's Focus</div>
                <div className="font-semibold text-foreground" data-testid="tasks-remaining">
                  {pendingTasks.length} tasks remaining
                </div>
              </div>
              <Button 
                onClick={handleTestWhatsApp}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-test-whatsapp"
              >
                Test WhatsApp Bot
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8" data-testid="dashboard-content">
          <StatsCards stats={taskStats} notesCount={notes.length} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <TodaysTasks tasks={tasks.map(task => ({ ...task, completedAt: task.completedAt ? task.completedAt.toString() : null }))} />
            <WhatsAppConversation />
          </div>

          <AnalyticsCharts />

          <RecentNotes notes={notes.map(note => ({ ...note, timestamp: note.timestamp.toString() }))} />
        </div>
      </main>
    </div>
  );
}
