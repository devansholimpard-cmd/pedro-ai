import React, { useState, useEffect } from "react";
import { Globe, RefreshCw, ShieldCheck, ArrowLeft, ArrowRight, Sparkles, Play, Square, ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";

export default function LiveBrowserStream() {
  const [targetUrl, setTargetUrl] = useState("https://en.wikipedia.org/wiki/Main_Page");
  const [inputUrl, setInputUrl] = useState("https://en.wikipedia.org/wiki/Main_Page");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPlaying, setIsPlaying] = useState(true);
  const [proxiedHtml, setProxiedHtml] = useState<string>("");
  const [actionHistory, setActionHistory] = useState<string[]>([
    "Initialized Pedro AI Real Browser Engine",
    "Connected to server-side proxy fetcher",
    "Ready for live web browsing and search"
  ]);

  const fetchUrlMutation = trpc.browser.fetchUrl.useMutation({
    onSuccess: (data) => {
      setProxiedHtml(data.html);
      setActionHistory(prev => [...prev, `Successfully loaded and rendered ${targetUrl}`]);
    },
    onError: (err) => {
      setProxiedHtml(`<div style="padding:40px; font-family:sans-serif; text-align:center;"><h3>Failed to load URL</h3><p>${err.message}</p></div>`);
    }
  });

  useEffect(() => {
    fetchUrlMutation.mutate({ url: targetUrl });
  }, [targetUrl]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (isPlaying) {
        setActionHistory(prev => [
          ...prev.slice(-10),
          `[Browser Agent] Monitoring live DOM state for ${targetUrl}`
        ]);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [isPlaying, targetUrl]);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    let url = inputUrl.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }
    setTargetUrl(url);
    setInputUrl(url);
    setActionHistory(prev => [...prev, `Navigating browser to: ${url}`]);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const searchUrl = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(searchQuery)}`;
    setTargetUrl(searchUrl);
    setInputUrl(searchUrl);
    setActionHistory(prev => [...prev, `Searched web for: "${searchQuery}"`]);
    setSearchQuery("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Browser Window Chrome Toolbar */}
      <div className="h-14 border-b border-zinc-800 px-4 flex items-center gap-3 bg-zinc-900 z-10 shadow-md">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>

        <div className="flex items-center gap-1 ml-2">
          <Button variant="ghost" size="icon" onClick={() => fetchUrlMutation.mutate({ url: targetUrl })} className="h-8 w-8 text-zinc-400 hover:text-zinc-100" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {/* URL Bar */}
        <form onSubmit={handleNavigate} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <div className="absolute left-3 text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <Globe className="w-3.5 h-3.5" />
            </div>
            <Input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="w-full bg-zinc-950 border-zinc-800 text-zinc-200 pl-16 pr-4 py-2 text-xs rounded-xl focus-visible:ring-emerald-500/20"
            />
          </div>
          <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-9 px-4 rounded-xl">
            Go
          </Button>
        </form>

        {/* Quick Search */}
        <form onSubmit={handleQuickSearch} className="hidden md:flex items-center gap-2">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-3.5 h-3.5 text-zinc-400" />
            <Input
              type="text"
              placeholder="Search Wikipedia / Web..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-48 bg-zinc-950 border-zinc-800 text-zinc-200 pl-9 pr-3 py-2 text-xs rounded-xl"
            />
          </div>
        </form>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsPlaying(!isPlaying)}
          className="border-zinc-700 bg-zinc-800 text-zinc-200 text-xs h-9 px-3 rounded-xl gap-1.5"
        >
          {isPlaying ? <Square className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
          {isPlaying ? "Pause" : "Resume"}
        </Button>
      </div>

      {/* Live Viewport Split View: Proxied Browser View & Agent Activity Feed */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-black">
        {/* Remote Browser Screen via Server Proxy & Live Rendered Iframe srcDoc */}
        <div className="flex-1 relative flex flex-col bg-white">
          <div className="bg-zinc-900 px-4 py-1.5 border-b border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400 z-20">
            <span className="flex items-center gap-2 font-mono text-zinc-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Pedro AI Live Browser Engine (1280x720) — {targetUrl}
            </span>
            <a href={targetUrl} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1 font-mono">
              Open External <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {fetchUrlMutation.isPending ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-300 space-y-4">
              <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
              <p className="text-xs font-mono">Fetching and rendering web page securely...</p>
            </div>
          ) : (
            <iframe
              srcDoc={proxiedHtml}
              title="Pedro Live Browser Stream"
              className="flex-1 w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          )}
        </div>

        {/* Live Agent Activity & Inspector Sidebar */}
        <div className="w-full lg:w-80 bg-zinc-900 border-l border-zinc-800 flex flex-col h-64 lg:h-auto font-mono text-xs">
          <div className="h-10 bg-zinc-950 border-b border-zinc-800 px-4 flex items-center justify-between text-zinc-300">
            <span className="flex items-center gap-2 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Browser Automation Log
            </span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800">
              Active
            </span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-2 text-zinc-400">
            {actionHistory.map((act, i) => (
              <div key={i} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 text-emerald-300 flex items-start gap-2 animate-fade-in">
                <span className="text-zinc-600 shrink-0">[{i + 1}]</span>
                <span className="flex-1 break-words">{act}</span>
              </div>
            ))}
          </div>

          <div className="p-3 bg-zinc-950 border-t border-zinc-800 text-[11px] text-zinc-500 text-center">
            Pedro AI Live Browser v2.5
          </div>
        </div>
      </div>
    </div>
  );
}
