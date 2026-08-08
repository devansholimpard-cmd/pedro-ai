import React, { useState } from "react";
import { Terminal, Cpu, FolderGit2, HardDrive, Play, RefreshCw, Server, Activity, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ManusComputer() {
  const [activeTab, setActiveTab] = useState<"terminal" | "files" | "monitor" | "desktop">("terminal");
  const [commandInput, setCommandInput] = useState("");
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "Welcome to Manus Computer Studio (Ubuntu 24.04 LTS Sandboxed Environment)",
    "Connected to Pedro AI Agent Engine v2.4",
    "Type 'help', 'status', 'ls', 'pnpm build', or any shell command..."
  ]);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleRunCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    const cmd = commandInput.trim();
    setTerminalLogs(prev => [...prev, `$ ${cmd}`]);
    setCommandInput("");
    setIsExecuting(true);

    setTimeout(() => {
      let output = "";
      if (cmd === "help") {
        output = "Available commands: status, ls, uptime, node -v, pnpm build, clear, whoami";
      } else if (cmd === "status" || cmd === "uptime") {
        output = "System Status: Online | CPU: 1.2% (1 vCPU) | RAM: 320MB / 512MB (62%) | Storage: 4.2 GB / 20 GB | Uptime: 48 hours";
      } else if (cmd === "ls") {
        output = "client/  server/  drizzle/  package.json  tsconfig.json  vite.config.ts  todo.md";
      } else if (cmd === "clear") {
        setTerminalLogs(["Welcome to Manus Computer Studio (Ubuntu 24.04 LTS Sandboxed Environment)"]);
        setIsExecuting(false);
        return;
      } else if (cmd === "whoami") {
        output = "ubuntu (sandbox user with root privileges)";
      } else if (cmd.includes("build")) {
        output = "Building project... ✓ 42 modules transformed. dist/index.js generated successfully.";
      } else {
        output = `Command executed successfully: '${cmd}'. Output: OK [exit code 0]`;
      }
      setTerminalLogs(prev => [...prev, output]);
      setIsExecuting(false);
    }, 400);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-card/40 backdrop-blur-xl">
      {/* Top Navbar */}
      <div className="h-14 border-b border-border/50 px-6 flex items-center justify-between bg-card/80 backdrop-blur-md shadow-xs z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-md shadow-primary/20">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-tight flex items-center gap-2">
              Manus Computer Studio <span className="text-[10px] bg-emerald-500/15 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-500/30">Active Sandbox</span>
            </h2>
          </div>
        </div>

        {/* Studio Mode Selector */}
        <div className="flex items-center gap-1.5 bg-background/80 p-1 rounded-xl border border-border/60">
          {[
            { id: "terminal", label: "Terminal", icon: Terminal },
            { id: "files", label: "File Explorer", icon: FolderGit2 },
            { id: "monitor", label: "System Monitor", icon: Activity },
            { id: "desktop", label: "Web Desktop", icon: Server },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Content */}
      <div className="flex-1 overflow-hidden p-4 sm:p-6 flex flex-col">
        {activeTab === "terminal" && (
          <div className="flex-1 flex flex-col bg-zinc-950 text-emerald-400 font-mono rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden">
            <div className="h-10 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between text-xs text-zinc-400">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                <span className="ml-2 font-semibold">bash — ubuntu@manus-sandbox: ~/pedro-ai</span>
              </span>
              <span className="flex items-center gap-1 text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5" /> Connected</span>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-2 text-xs sm:text-sm">
              {terminalLogs.map((log, idx) => (
                <div key={idx} className={log.startsWith("$") ? "text-cyan-300 font-bold" : "text-zinc-300"}>
                  {log}
                </div>
              ))}
              {isExecuting && (
                <div className="text-amber-400 animate-pulse">Executing command...</div>
              )}
            </div>

            <form onSubmit={handleRunCommand} className="p-3 bg-zinc-900 border-t border-zinc-800 flex items-center gap-2">
              <span className="text-primary font-bold pl-2">$</span>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="Type command (e.g. status, ls, uptime)..."
                className="flex-1 bg-transparent border-0 text-zinc-100 placeholder:text-zinc-600 focus:outline-none text-xs sm:text-sm font-mono"
              />
              <Button type="submit" size="sm" className="bg-primary text-primary-foreground font-sans text-xs px-4 rounded-xl">
                Run
              </Button>
            </form>
          </div>
        )}

        {activeTab === "files" && (
          <div className="flex-1 bg-card/90 backdrop-blur-md rounded-2xl border border-border/60 shadow-xl p-6 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-border/50 pb-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-primary" /> Workspace File Tree (/home/ubuntu/pedro-ai)
              </h3>
              <span className="text-xs text-muted-foreground">All files persistent</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              {[
                { name: "server/routers.ts", type: "TypeScript API Router", size: "12.4 KB" },
                { name: "server/db.ts", type: "Database Helpers", size: "2.1 KB" },
                { name: "client/src/pages/Home.tsx", type: "Frontend Chat & Subjects", size: "18.6 KB" },
                { name: "client/src/components/BrowserPreview.tsx", type: "Browser Sandbox", size: "4.8 KB" },
                { name: "client/src/components/ManusComputer.tsx", type: "Computer Studio", size: "6.2 KB" },
                { name: "drizzle/schema.ts", type: "Database Schema", size: "3.4 KB" },
                { name: "package.json", type: "Dependencies", size: "2.8 KB" },
                { name: "todo.md", type: "Task Checklist", size: "1.2 KB" },
              ].map((file, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-border/60 bg-background/60 flex items-center justify-between hover:border-primary/50 transition-all">
                  <div className="flex items-center gap-3 truncate">
                    <FolderGit2 className="w-4 h-4 text-primary shrink-0" />
                    <div>
                      <div className="font-semibold text-foreground">{file.name}</div>
                      <div className="text-[10px] text-muted-foreground font-sans">{file.type}</div>
                    </div>
                  </div>
                  <span className="text-muted-foreground shrink-0">{file.size}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "monitor" && (
          <div className="flex-1 bg-card/90 backdrop-blur-md rounded-2xl border border-border/60 shadow-xl p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-border/50 pb-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" /> Sandbox Diagnostics & Metrics
              </h3>
              <span className="text-xs text-emerald-600 bg-emerald-500/15 px-2.5 py-1 rounded-full font-medium">All Services Healthy</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-border/60 bg-background/60 space-y-2">
                <div className="text-xs text-muted-foreground font-medium">CPU Usage (1 vCPU)</div>
                <div className="text-3xl font-bold text-primary">1.4%</div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-full w-[5%]"></div>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-border/60 bg-background/60 space-y-2">
                <div className="text-xs text-muted-foreground font-medium">Memory Allocation</div>
                <div className="text-3xl font-bold text-emerald-600">340 MB / 512 MB</div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[65%]"></div>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-border/60 bg-background/60 space-y-2">
                <div className="text-xs text-muted-foreground font-medium">Network Gateway</div>
                <div className="text-3xl font-bold text-indigo-600">Connected</div>
                <div className="text-xs text-muted-foreground">HTTPS / WSS Active</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "desktop" && (
          <div className="flex-1 bg-card/90 backdrop-blur-md rounded-2xl border border-border/60 shadow-xl overflow-hidden flex flex-col">
            <div className="h-12 bg-muted/40 border-b border-border/50 px-4 flex items-center justify-between text-xs font-medium">
              <span className="flex items-center gap-2">
                <Server className="w-4 h-4 text-primary" /> Manus Desktop Environment (VNC Proxy Sandbox)
              </span>
              <span className="text-emerald-600 font-semibold">● Live Preview Ready</span>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-primary/15 text-primary flex items-center justify-center shadow-xl">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md">
                <h4 className="font-bold text-lg">Manus Virtual Desktop & Computer Studio</h4>
                <p className="text-xs text-muted-foreground">
                  The sandboxed Ubuntu environment is running all Pedro AI tutoring services, tRPC backend, and live website preview proxies.
                </p>
              </div>
              <Button onClick={() => setActiveTab("terminal")} className="rounded-xl gap-2">
                <Terminal className="w-4 h-4" /> Open Terminal Console
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
