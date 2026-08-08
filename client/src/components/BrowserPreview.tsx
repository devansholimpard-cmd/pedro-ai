import React, { useState, useEffect } from "react";
import { Globe, ArrowLeft, ArrowRight, RotateCw, ExternalLink, ShieldCheck, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";

export default function BrowserPreview() {
  const [urlInput, setUrlInput] = useState("https://en.wikipedia.org/wiki/Main_Page");
  const [currentUrl, setCurrentUrl] = useState("https://en.wikipedia.org/wiki/Main_Page");
  const [renderedHtml, setRenderedHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchMutation = trpc.browser.fetchUrl.useMutation({
    onSuccess: (data) => {
      setIsLoading(false);
      setRenderedHtml(data.html);
      setCurrentUrl(data.finalUrl);
    },
    onError: (err) => {
      setIsLoading(false);
      alert(err.message || "Failed to load URL");
    }
  });

  const loadUrl = (targetUrl: string) => {
    let target = targetUrl.trim();
    if (!target.startsWith("http://") && !target.startsWith("https://")) {
      target = `https://${target}`;
    }
    setIsLoading(true);
    fetchMutation.mutate({ url: target });
  };

  useEffect(() => {
    loadUrl(currentUrl);
  }, []);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    loadUrl(urlInput);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-card/40 backdrop-blur-xl">
      {/* Browser Toolbar */}
      <div className="h-14 border-b border-border/50 px-4 flex items-center gap-3 bg-card/80 backdrop-blur-md shadow-xs z-10">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg">
            <ArrowRight className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => loadUrl(currentUrl)}
            className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? "animate-spin text-primary" : ""}`} />
          </Button>
        </div>

        {/* URL Bar */}
        <form onSubmit={handleNavigate} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <div className="absolute left-3 text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <Globe className="w-3.5 h-3.5" />
            </div>
            <Input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter website URL (e.g. google.com, wikipedia.org)"
              className="w-full bg-background/80 border-border/60 pl-16 pr-4 py-2 text-xs rounded-xl shadow-inner focus-visible:ring-primary/20"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 px-4 rounded-xl gap-1.5 shadow-xs">
            <Search className="w-3.5 h-3.5" /> Browse
          </Button>
        </form>

        <a 
          href={currentUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary px-3 py-1.5 rounded-xl border border-border/50 bg-background/50 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Open Tab
        </a>
      </div>

      {/* Browser Viewport / Rendered Iframe */}
      <div className="flex-1 relative bg-white dark:bg-zinc-950 flex flex-col">
        {isLoading && (
          <div className="absolute inset-0 bg-background/70 backdrop-blur-xs flex items-center justify-center z-20 gap-3">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <span className="text-sm font-medium">Browsing and previewing {currentUrl}...</span>
          </div>
        )}

        <div className="bg-muted/40 px-4 py-2 border-b border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3 h-3 text-primary" /> Pedro AI Computer Browser & Website Viewer (Live Rendered Sandbox)
          </span>
          <span>Viewing: {currentUrl}</span>
        </div>

        <iframe
          srcDoc={renderedHtml}
          title="Browser Sandbox Preview"
          className="flex-1 w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
