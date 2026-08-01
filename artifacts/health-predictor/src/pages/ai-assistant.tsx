import { useState, useRef, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Send, Plus, Trash2, MessageSquare, Bot, User, Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  getListOpenaiConversationsQueryKey,
  getGetOpenaiConversationQueryKey,
  getBaseUrl,
  type OpenaiConversation,
  type OpenaiMessage,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

function MessageBubble({ message }: { message: OpenaiMessage | { role: string; content: string; id: number; createdAt: string; conversationId: number } }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} mb-4`}
      data-testid={`message-bubble-${message.id}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground border border-border"
      }`}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-primary" />}
      </div>
      <div className={`max-w-[75%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-muted/60 text-foreground rounded-tl-sm border border-border/50"
        }`}>
          <FormattedContent content={message.content} />
        </div>
        <span className="text-xs text-muted-foreground px-1">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </motion.div>
  );
}

function FormattedContent({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith("**") && line.endsWith("**")) {
          return <p key={i} className="font-semibold">{line.slice(2, -2)}</p>;
        }
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-0.5 flex-shrink-0">•</span>
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        if (line === "") return <div key={i} className="h-1" />;
        // Inline bold
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i}>
            {parts.map((part, j) =>
              part.startsWith("**") && part.endsWith("**")
                ? <strong key={j}>{part.slice(2, -2)}</strong>
                : part
            )}
          </p>
        );
      })}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4">
      <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center flex-shrink-0">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      <div className="bg-muted/60 border border-border/50 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-primary/60"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AIAssistant() {
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [localMessages, setLocalMessages] = useState<OpenaiMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: conversations, isLoading: convsLoading } = useListOpenaiConversations();
  const { data: activeConv, isLoading: convLoading } = useGetOpenaiConversation(
    activeConvId!,
    { query: { enabled: !!activeConvId, queryKey: getGetOpenaiConversationQueryKey(activeConvId!) } }
  );

  const createConv = useCreateOpenaiConversation();
  const deleteConv = useDeleteOpenaiConversation();

  // Sync messages from server when conv loads
  useEffect(() => {
    if (activeConv?.messages) {
      setLocalMessages(activeConv.messages);
    }
  }, [activeConv]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, streamingContent]);

  const handleNewConversation = useCallback(async () => {
    const title = `Health Chat — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`;
    createConv.mutate({ data: { title } }, {
      onSuccess: (conv) => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        setActiveConvId(conv.id);
        setLocalMessages([]);
      },
      onError: () => toast({ title: "Could not start conversation", variant: "destructive" }),
    });
  }, [createConv, queryClient, toast]);

  const handleDeleteConversation = useCallback((id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteConv.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        if (activeConvId === id) {
          setActiveConvId(null);
          setLocalMessages([]);
        }
      },
    });
  }, [deleteConv, queryClient, activeConvId]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || isStreaming || !activeConvId) return;

    const userMsg: OpenaiMessage = {
      id: Date.now(),
      conversationId: activeConvId,
      role: "user",
      content: input.trim(),
      createdAt: new Date().toISOString(),
    };

    setLocalMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);
    setStreamingContent("");

    const token = localStorage.getItem("medisense_token");
    const apiBaseUrl = getBaseUrl() ?? "";

    try {
      const response = await fetch(`${apiBaseUrl}/api/openai/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ content: userMsg.content }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to connect to AI");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      let buffer = "";
      let streamError: string | null = null;

      readLoop: while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Buffer partial lines: a "data: ..." line can be split across two
        // chunk reads, so only process complete lines and carry the
        // trailing partial line over to the next chunk.
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;

          let data: { content?: string; done?: boolean; error?: string };
          try {
            data = JSON.parse(line.slice(6));
          } catch {
            // Malformed individual SSE line — skip just this line.
            continue;
          }

          // Handle the parsed payload outside the JSON.parse try/catch so a
          // server-reported error isn't mistaken for a parse failure and
          // silently dropped.
          if (data.error) {
            streamError = data.error;
            break readLoop;
          }
          if (data.content) {
            accumulated += data.content;
            setStreamingContent(accumulated);
          }
          if (data.done) {
            const assistantMsg: OpenaiMessage = {
              id: Date.now() + 1,
              conversationId: activeConvId,
              role: "assistant",
              content: accumulated,
              createdAt: new Date().toISOString(),
            };
            setLocalMessages((prev) => [...prev, assistantMsg]);
            setStreamingContent("");
            setIsStreaming(false);
            queryClient.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(activeConvId) });
          }
        }
      }

      if (streamError) {
        throw new Error(streamError);
      }
    } catch (err) {
      setIsStreaming(false);
      setStreamingContent("");
      toast({
        title: err instanceof Error && err.message ? err.message : "Failed to get AI response. Please try again.",
        variant: "destructive",
      });
    }
  }, [input, isStreaming, activeConvId, queryClient, toast]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const noConversationSelected = !activeConvId;
  const hasMessages = localMessages.length > 0;

  return (
    <div className="flex h-[calc(100vh-0px)] overflow-hidden" data-testid="ai-assistant-page">
      {/* Sidebar */}
      <aside className="w-72 border-r bg-background/50 flex flex-col flex-shrink-0">
        <div className="p-4 border-b">
          <Button
            onClick={handleNewConversation}
            disabled={createConv.isPending}
            className="w-full gap-2"
            data-testid="button-new-conversation"
          >
            {createConv.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            New Conversation
          </Button>
        </div>

        <ScrollArea className="flex-1 p-3">
          {convsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
            </div>
          ) : !conversations?.length ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <MessageSquare className="h-8 w-8 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">No conversations yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Start a new chat to begin.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {[...(conversations ?? [])].reverse().map((conv: OpenaiConversation) => (
                <button
                  key={conv.id}
                  onClick={() => { setActiveConvId(conv.id); setLocalMessages([]); }}
                  data-testid={`conversation-item-${conv.id}`}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-2 group transition-colors ${
                    activeConvId === conv.id
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                  <span className="text-sm font-medium truncate flex-1">{conv.title}</span>
                  <span
                    role="button"
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                    data-testid={`button-delete-conv-${conv.id}`}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-destructive transition-opacity flex-shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="p-4 border-t bg-muted/20">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
            <p>AI responses are not a substitute for professional medical advice.</p>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {noConversationSelected ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="max-w-md"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-display font-semibold text-foreground mb-3">
                MediSense AI Assistant
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Ask about your symptoms, understand your health analysis results, get guidance on when to see a doctor, or explore general health topics — powered by GPT.
              </p>
              <div className="grid grid-cols-1 gap-2 mb-8 text-left">
                {[
                  "What could cause persistent headaches and fatigue?",
                  "Help me understand my symptom analysis results",
                  "When should I visit an emergency room?",
                  "What questions should I ask my cardiologist?",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={async () => {
                      let convId = activeConvId;
                      if (!convId) {
                        await new Promise<void>((resolve) => {
                          createConv.mutate({
                            data: { title: `Health Chat — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}` }
                          }, {
                            onSuccess: (conv) => {
                              queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
                              setActiveConvId(conv.id);
                              convId = conv.id;
                              setLocalMessages([]);
                              resolve();
                            },
                          });
                        });
                      }
                      setInput(suggestion);
                    }}
                    data-testid={`suggestion-${suggestion.slice(0, 20)}`}
                    className="px-4 py-3 text-sm text-left rounded-xl border border-border bg-background hover:bg-muted hover:border-primary/30 transition-all text-muted-foreground hover:text-foreground"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <Button onClick={handleNewConversation} className="gap-2" data-testid="button-start-chat">
                <Plus className="h-4 w-4" />
                Start New Chat
              </Button>
            </motion.div>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="border-b px-6 py-4 flex items-center gap-3 bg-background/80 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">
                  {convLoading ? <Skeleton className="h-4 w-40" /> : activeConv?.title ?? "Health Assistant"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {isStreaming ? "Thinking..." : "AI Health Assistant"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-6 py-4">
              {convLoading && !hasMessages ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className={`flex gap-3 ${i % 2 === 0 ? "flex-row-reverse" : ""}`}>
                      <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                      <Skeleton className={`h-16 rounded-2xl ${i % 2 === 0 ? "w-48" : "w-64"}`} />
                    </div>
                  ))}
                </div>
              ) : !hasMessages ? (
                <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                  <MessageSquare className="h-8 w-8 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">Send a message to start the conversation.</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {localMessages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))}
                  {isStreaming && streamingContent && (
                    <MessageBubble
                      key="streaming"
                      message={{
                        id: -1,
                        conversationId: activeConvId!,
                        role: "assistant",
                        content: streamingContent,
                        createdAt: new Date().toISOString(),
                      }}
                    />
                  )}
                  {isStreaming && !streamingContent && <TypingIndicator />}
                </AnimatePresence>
              )}
              <div ref={messagesEndRef} />
            </ScrollArea>

            {/* Input */}
            <div className="border-t p-4 bg-background/80 backdrop-blur-sm">
              <div className="flex gap-3 items-end max-w-4xl mx-auto">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about your health, symptoms, or medical concerns..."
                  className="resize-none min-h-[52px] max-h-[160px] text-sm rounded-xl"
                  rows={1}
                  disabled={isStreaming}
                  data-testid="input-message"
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isStreaming}
                  size="icon"
                  className="h-[52px] w-[52px] rounded-xl flex-shrink-0"
                  data-testid="button-send-message"
                >
                  {isStreaming
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Send className="h-4 w-4" />
                  }
                </Button>
              </div>
              <p className="text-center text-xs text-muted-foreground mt-2">
                Press Enter to send — Shift+Enter for new line
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
