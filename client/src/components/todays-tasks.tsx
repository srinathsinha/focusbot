import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Task {
  id: string;
  text: string;
  status: "pending" | "done";
  priority: number | null;
  source: "rollover" | "new";
  completedAt: string | null;
}

interface TodaysTasksProps {
  tasks: Task[];
}

export default function TodaysTasks({ tasks }: TodaysTasksProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      const response = await apiRequest("PATCH", `/api/tasks/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleToggleTask = (task: Task) => {
    const newStatus = task.status === "pending" ? "done" : "pending";
    updateTaskMutation.mutate({ 
      id: task.id, 
      updates: { status: newStatus } 
    });
  };

  const formatCompletionTime = (completedAt: string | null) => {
    if (!completedAt) return null;
    return new Date(completedAt).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const sortedTasks = [...tasks].sort((a, b) => (a.priority || 0) - (b.priority || 0));
  const pendingCount = tasks.filter(task => task.status === "pending").length;

  return (
    <div className="bg-card border border-border rounded-lg" data-testid="todays-tasks">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Today's Tasks</h3>
          <span className="text-sm text-muted-foreground" data-testid="text-tasks-remaining">
            {pendingCount} remaining
          </span>
        </div>
      </div>
      <div className="p-6 space-y-4">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground" data-testid="empty-tasks">
            No tasks for today. Great job staying on top of things! 🎉
          </div>
        ) : (
          sortedTasks.map((task) => (
            <div
              key={task.id}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                task.status === "done" ? "bg-muted/50" : "hover:bg-muted/30"
              )}
              onClick={() => handleToggleTask(task)}
              data-testid={`task-${task.id}`}
            >
              <div 
                className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center",
                  task.status === "done" 
                    ? "bg-secondary" 
                    : "border-2 border-muted-foreground"
                )}
              >
                {task.status === "done" && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              
              <span 
                className={cn(
                  task.status === "done" 
                    ? "text-muted-foreground line-through" 
                    : "text-foreground"
                )}
                data-testid={`task-text-${task.id}`}
              >
                {task.text}
              </span>
              
              <div className="ml-auto flex items-center gap-2">
                {task.status === "done" && task.completedAt && (
                  <span className="text-xs text-muted-foreground" data-testid={`task-completed-time-${task.id}`}>
                    {formatCompletionTime(task.completedAt)}
                  </span>
                )}
                
                {task.status === "pending" && (task.priority === 1 || task.priority === 0) && (
                  <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-md">
                    High Priority
                  </span>
                )}
                
                {task.source === "new" && task.status === "pending" && (
                  <span className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-md">
                    New
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
