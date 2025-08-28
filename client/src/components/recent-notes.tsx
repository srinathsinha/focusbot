interface Note {
  id: string;
  text: string;
  timestamp: string;
}

interface RecentNotesProps {
  notes: Note[];
}

export default function RecentNotes({ notes }: RecentNotesProps) {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = date.toDateString() === today.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) {
      return `Today ${date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })}`;
    } else if (isYesterday) {
      return `Yesterday ${date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }
  };

  const getColorIndicator = (index: number) => {
    const colors = ['bg-primary', 'bg-accent', 'bg-secondary', 'bg-destructive', 'bg-muted-foreground'];
    return colors[index % colors.length];
  };

  return (
    <div className="bg-card border border-border rounded-lg" data-testid="recent-notes">
      <div className="p-6 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Recent Notes</h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {notes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="empty-notes">
              No notes yet. Start capturing your thoughts with "/note" in WhatsApp! 📝
            </div>
          ) : (
            notes.slice(0, 5).map((note, index) => (
              <div 
                key={note.id} 
                className="flex items-start gap-4 p-4 border border-border rounded-lg"
                data-testid={`note-${note.id}`}
              >
                <div 
                  className={`w-2 h-2 ${getColorIndicator(index)} rounded-full mt-2 flex-shrink-0`}
                  data-testid={`note-indicator-${note.id}`}
                />
                <div className="flex-1">
                  <p className="text-foreground" data-testid={`note-text-${note.id}`}>
                    {note.text}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1" data-testid={`note-timestamp-${note.id}`}>
                    {formatTimestamp(note.timestamp)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
