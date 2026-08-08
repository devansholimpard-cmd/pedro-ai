import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { 
  Atom, Calculator, Globe, BookOpen, Languages, Sparkles, 
  Send, Plus, Trash2, Bot, User, MessageSquare, 
  ChevronRight, RefreshCw, CheckCircle2, Clock, Paperclip, X, Image as ImageIcon 
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { Streamdown } from "streamdown";

const SUBJECTS = [
  { id: "general", name: "General AI", icon: Sparkles, color: "bg-indigo-500/15 text-indigo-600 border-indigo-500/30", desc: "Ask any question on any topic!" },
  { id: "science", name: "Science", icon: Atom, color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30", desc: "Physics, Chemistry, Biology & Experiments" },
  { id: "maths", name: "Mathematics", icon: Calculator, color: "bg-blue-500/15 text-blue-600 border-blue-500/30", desc: "Algebra, Geometry, Calculus & Equations" },
  { id: "sst", name: "SST (Social Studies)", icon: Globe, color: "bg-amber-500/15 text-amber-600 border-amber-500/30", desc: "History, Geography, Civics & Economics" },
  { id: "english", name: "English", icon: BookOpen, color: "bg-rose-500/15 text-rose-600 border-rose-500/30", desc: "Literature, Grammar, Essays & Vocabulary" },
  { id: "hindi", name: "Hindi (हिंदी)", icon: Languages, color: "bg-purple-500/15 text-purple-600 border-purple-500/30", desc: "व्याकरण, साहित्य, निबंध & हिंदी चर्चा" },
];

const STUDY_THEMES = [
  "from-amber-100 via-orange-50 to-yellow-100 dark:from-zinc-950 dark:via-neutral-900 dark:to-stone-950",
  "from-emerald-100 via-teal-50 to-green-100 dark:from-zinc-950 dark:via-emerald-950/30 dark:to-neutral-950",
  "from-blue-100 via-indigo-50 to-sky-100 dark:from-zinc-950 dark:via-blue-950/30 dark:to-neutral-950",
  "from-purple-100 via-violet-50 to-fuchsia-100 dark:from-zinc-950 dark:via-purple-950/30 dark:to-neutral-950",
  "from-rose-100 via-pink-50 to-red-100 dark:from-zinc-950 dark:via-rose-950/30 dark:to-neutral-950",
];

export default function Home() {
  const [activeSubject, setActiveSubject] = useState<"general" | "science" | "maths" | "sst" | "english" | "hindi">("general");
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [enableWebSearch, setEnableWebSearch] = useState(true);
  const [currentTheme, setCurrentTheme] = useState(STUDY_THEMES[0]);
  const [attachedFileUrl, setAttachedFileUrl] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const randomIdx = Math.floor(Math.random() * STUDY_THEMES.length);
    setCurrentTheme(STUDY_THEMES[randomIdx]);
  }, []);

  const { data: chats = [], refetch: refetchChats } = trpc.chats.list.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });
  const { data: currentChatData, refetch: refetchCurrentChat } = trpc.chats.get.useQuery(
    { chatId: activeChatId! },
    { enabled: activeChatId !== null }
  );

  const deleteChatMutation = trpc.chats.delete.useMutation({
    onSuccess: (_, variables) => {
      if (activeChatId === variables.chatId) {
        setActiveChatId(null);
      }
      refetchChats();
    },
  });

  const uploadMutation = trpc.upload.file.useMutation({
    onSuccess: (data) => {
      setAttachedFileUrl(data.url);
      setIsUploading(false);
    },
    onError: (err: any) => {
      setIsUploading(false);
      alert(err.message || "File upload failed");
    },
  });

  const chatMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      setActiveChatId(data.chatId);
      setInputMessage("");
      setAttachedFileUrl(null);
      setAttachedFileName(null);
      setIsSending(false);
      refetchChats();
      refetchCurrentChat();
    },
    onError: (err: any) => {
      setIsSending(false);
      alert(err.message || "Failed to get AI response.");
    },
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentChatData?.messages, isSending]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result as string;
      uploadMutation.mutate({
        base64Data,
        filename: file.name,
        mimeType: file.type || "application/octet-stream",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputMessage.trim() && !attachedFileUrl) || isSending || isUploading) return;

    const text = inputMessage.trim() || `Uploaded attachment: ${attachedFileName || "File"}`;
    setIsSending(true);

    chatMutation.mutate({
      message: text,
      subject: activeSubject,
      chatId: activeChatId || undefined,
      enableWebSearch,
      attachmentUrl: attachedFileUrl || undefined,
    });
  };

  const currentSubjectObj = SUBJECTS.find(s => s.id === activeSubject) || SUBJECTS[0];

  return (
    <DashboardLayout>
      <div className={`flex flex-col lg:flex-row h-[calc(100vh-3.5vh)] bg-gradient-to-br ${currentTheme} transition-colors duration-700 overflow-hidden`}>
        
        {/* Left Sidebar: Subjects & Recent Chats */}
        <div className="w-full lg:w-80 border-r border-border/50 bg-card/60 backdrop-blur-xl flex flex-col h-full shrink-0">
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Study Subjects
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveChatId(null);
                setInputMessage("");
                setAttachedFileUrl(null);
                setAttachedFileName(null);
              }}
              className="gap-1.5 text-xs rounded-xl h-8 bg-background/50 hover:bg-background shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> New Session
            </Button>
          </div>

          {/* Subject Pills List */}
          <div className="p-3 grid grid-cols-2 lg:grid-cols-1 gap-2 overflow-y-auto max-h-[40vh] lg:max-h-[50vh]">
            {SUBJECTS.map((sub) => {
              const Icon = sub.icon;
              const isSelected = activeSubject === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubject(sub.id as any)}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-md scale-[1.02]"
                      : "bg-background/40 hover:bg-background/80 border-border/50 text-foreground"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? "bg-white/20 text-white" : sub.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col truncate">
                    <span className="text-xs font-semibold truncate">{sub.name}</span>
                    <span className={`text-[10px] truncate ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      {sub.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Recent Study Sessions */}
          <div className="flex-1 border-t border-border/50 flex flex-col overflow-hidden p-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Recent Sessions
            </h3>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {chats.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No previous study sessions yet.</p>
              ) : (
                chats.map((c: any) => (
                  <div
                    key={c.id}
                    onClick={() => setActiveChatId(c.id)}
                    className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs font-medium transition-all ${
                      activeChatId === c.id
                        ? "bg-primary/10 text-primary border border-primary/30"
                        : "hover:bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="truncate flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      {c.title || "Study Chat"}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChatMutation.mutate({ chatId: c.id });
                      }}
                      className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity p-1"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Task Progress Status */}
          <div className="p-3 border-t border-border/50 bg-background/30 text-[11px] text-muted-foreground space-y-1">
            <div className="flex items-center justify-between font-semibold">
              <span>Task Progress</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono">100% Ready</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Pedro AI Tutor & Attachments active</span>
            </div>
          </div>
        </div>

        {/* Right Main Panel: AI Chat */}
        <div className="flex-1 flex flex-col h-full bg-background/40 backdrop-blur-md overflow-hidden relative">
          
          {/* Top Bar */}
          <div className="h-14 border-b border-border/50 px-6 flex items-center justify-between bg-card/60 backdrop-blur-xl shrink-0">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${currentSubjectObj.color}`}>
                <currentSubjectObj.icon className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight">{currentSubjectObj.name} Assistant</h1>
                <p className="text-[11px] text-muted-foreground">{currentSubjectObj.desc}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setEnableWebSearch(!enableWebSearch)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  enableWebSearch
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                    : "bg-muted text-muted-foreground border-border"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${enableWebSearch ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"}`}></span>
                Web Search {enableWebSearch ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {!activeChatId || !currentChatData?.messages || currentChatData.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center max-w-lg mx-auto text-center space-y-6 py-12">
                <div className="w-20 h-20 rounded-3xl bg-primary/10 text-primary flex items-center justify-center shadow-inner">
                  <Sparkles className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight">Hello! I'm Pedro AI, your expert study assistant.</h2>
                  <p className="text-sm text-muted-foreground">
                    Ask questions or attach photos, homework papers, and PDFs for instant AI explanation!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
                  {[
                    "Explain Photosynthesis with a diagram summary",
                    "Solve quadratic equation: 2x² - 5x + 3 = 0",
                    "What were the key causes of the French Revolution?",
                    "Write a formal letter for sick leave in English"
                  ].map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setInputMessage(suggestion);
                      }}
                      className="p-3 rounded-2xl bg-card/80 hover:bg-card border border-border/60 text-xs font-medium transition-all shadow-sm hover:shadow text-left flex items-center justify-between group"
                    >
                      <span className="truncate">{suggestion}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              currentChatData.messages.map((msg: any, i: number) => {
                const isUser = msg.role === "user";
                return (
                  <div key={i} className={`flex items-start gap-3.5 ${isUser ? "flex-row-reverse" : ""}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isUser ? "bg-primary text-primary-foreground" : "bg-card border border-border text-primary shadow-sm"}`}>
                      {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`max-w-[80%] sm:max-w-[70%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                      isUser
                        ? "bg-primary text-primary-foreground rounded-tr-none"
                        : "bg-card/90 backdrop-blur-md border border-border/80 text-foreground rounded-tl-none"
                    }`}>
                      {msg.attachmentUrl && (
                        <div className="mb-2.5 pb-2 border-b border-white/20 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 shrink-0" />
                          <a href={msg.attachmentUrl} target="_blank" rel="noreferrer" className="text-xs underline truncate">
                            View Attached File / Photo
                          </a>
                        </div>
                      )}
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <div className="prose dark:prose-invert max-w-none text-sm">
                          <Streamdown>{msg.content}</Streamdown>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-card border border-border text-primary shadow-sm flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-card/90 backdrop-blur-md border border-border/80 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-3">
                  <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">Pedro AI is analyzing question & attachments...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="p-4 sm:p-6 bg-card/60 backdrop-blur-xl border-t border-border/50 shrink-0">
            {attachedFileName && (
              <div className="max-w-4xl mx-auto mb-2.5 flex items-center gap-2 bg-background/80 border border-border/80 px-3 py-1.5 rounded-xl text-xs w-fit">
                <Paperclip className="w-3.5 h-3.5 text-primary" />
                <span className="font-medium truncate max-w-[200px]">{attachedFileName}</span>
                {isUploading ? (
                  <span className="text-muted-foreground text-[10px] animate-pulse">Uploading...</span>
                ) : (
                  <button
                    onClick={() => {
                      setAttachedFileUrl(null);
                      setAttachedFileName(null);
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,.pdf,.txt,.doc,.docx"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3 bg-background/80 hover:bg-background border border-border/80 rounded-2xl text-muted-foreground hover:text-foreground transition-all shadow-sm"
                title="Attach photo or file"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <input
                type="text"
                placeholder={`Ask Pedro anything in ${currentSubjectObj.name} or attach homework...`}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={isSending || isUploading}
                className="flex-1 bg-background/85 border border-border/80 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm transition-all"
              />

              <Button
                type="submit"
                disabled={isSending || isUploading || (!inputMessage.trim() && !attachedFileUrl)}
                size="lg"
                className="rounded-2xl px-6 shadow-md hover:shadow-lg transition-all gap-2 bg-primary text-primary-foreground"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>
            <div className="text-center mt-2.5 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
              <span>Pedro is AI and can make mistakes. Please double-check important study facts.</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>File & Photo Attachments Enabled</span>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
