interface StatsCardsProps {
  stats: {
    completed: number;
    pending: number;
    streak: number;
  };
  notesCount: number;
}

export default function StatsCards({ stats, notesCount }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-cards">
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-tasks-completed">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Tasks Completed</p>
            <p className="text-2xl font-bold text-foreground" data-testid="text-completed-count">
              {stats.completed}
            </p>
            <p className="text-xs text-secondary">+3 from yesterday</p>
          </div>
          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-focus-streak">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Focus Streak</p>
            <p className="text-2xl font-bold text-foreground" data-testid="text-streak-count">
              {stats.streak} days
            </p>
            <p className="text-xs text-secondary">Personal best!</p>
          </div>
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-avg-mood">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Avg Mood</p>
            <p className="text-2xl font-bold text-foreground" data-testid="text-mood-avg">4.2</p>
            <p className="text-xs text-secondary">This week</p>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-notes-today">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Notes Today</p>
            <p className="text-2xl font-bold text-foreground" data-testid="text-notes-count">
              {notesCount}
            </p>
            <p className="text-xs text-muted-foreground">Quick thoughts</p>
          </div>
          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
