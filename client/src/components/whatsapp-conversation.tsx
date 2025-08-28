import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface WhatsappMessage {
  id: string;
  body: string;
  direction: "inbound" | "outbound";
  timestamp: string;
}

export default function WhatsAppConversation() {
  const { data: messages = [] } = useQuery<WhatsappMessage[]>({
    queryKey: ["/api/whatsapp/messages"],
  });

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatMessageText = (text: string) => {
    // Convert simple line breaks to HTML
    return text.split('\n').map((line, index) => (
      <span key={index}>
        {line}
        {index < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  return (
    <div className="bg-card border border-border rounded-lg" data-testid="whatsapp-conversation">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">WhatsApp Conversation</h3>
          <div className="flex items-center gap-2" data-testid="connection-status">
            <div className="w-2 h-2 bg-secondary rounded-full"></div>
            <span className="text-sm text-muted-foreground">Connected</span>
          </div>
        </div>
      </div>
      
      <div className="p-6 h-80 overflow-y-auto" data-testid="messages-container">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="empty-messages">
              No messages yet. Send a test message using the button above! 💬
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.direction === "outbound" ? "justify-end" : ""
                )}
                data-testid={`message-${message.id}`}
              >
                <div
                  className={cn(
                    "message-bubble rounded-lg px-4 py-3 max-w-[85%]",
                    message.direction === "outbound"
                      ? "user-message bg-primary text-primary-foreground ml-auto"
                      : "bot-message bg-muted text-muted-foreground"
                  )}
                >
                  <div className="text-sm" data-testid={`message-body-${message.id}`}>
                    {formatMessageText(message.body)}
                  </div>
                  <div 
                    className={cn(
                      "text-xs mt-2",
                      message.direction === "outbound" 
                        ? "opacity-70" 
                        : "text-muted-foreground"
                    )}
                    data-testid={`message-time-${message.id}`}
                  >
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="p-6 border-t border-border bg-muted/20" data-testid="conversation-footer">
        <div className="text-sm text-muted-foreground text-center">
          💡 Continue the conversation in WhatsApp
        </div>
      </div>
    </div>
  );
}
