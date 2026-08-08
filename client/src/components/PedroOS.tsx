import React, { useState } from "react";
import { 
  Terminal as TerminalIcon, FolderTree, Globe, Code, Cpu, 
  Settings, Play, X, Minus, Square, Sparkles, FileText, CheckCircle2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type WindowId = "terminal" | "files" | "browser" | "code" | "settings";

interface WindowState {
  id: WindowId;
  title: string;
  icon: any;
  isOpen: boolean;
  isMinimized: boolean;
  zIndex: number;
}

export default function PedroOS() {
  const [windows, setWindows] = useState<WindowState[]>([
    { id: "terminal", title: "Pedro Terminal", icon: TerminalIcon, isOpen: true, isMinimized: false, zIndex: 10 },
    { id: "files", title: "Pedro File Explorer", icon: FolderTree, isOpen: false, isMinimized: false, zIndex: 5 },
    { id: "browser", title: "Pedro Web Browser", icon: Globe, isOpen: false, isMinimized: false, zIndex: 6 },
    { id: "code", title: "Pedro Code Studio", icon: Code, isOpen: false, isMinimized: false, zIndex: 7 },
  ]);
  const [highestZ, setHighestZ] = useState(20);

  const [terminalCommands, setTerminalCommands] = useState<string[]>([
    "Pedro OS v3.0 [Kernel 6.12-pedro]",
    "Type 'help' for available commands or click desktop icons."
  ]);
  const [currentCmd, setCurrentCmd] = useState("");

  const toggleWindow = (id: WindowId) => {
    setWindows(prev => prev.map(w => {
      if (w.id === id) {
        return { ...w, isOpen: true, isMinimized: false, zIndex: highestZ + 1 };
      }
      return w;
    }));
    setHighestZ(prev => prev + 1);
  };

  const closeWindow = (id: WindowId, e: React.MouseEvent) => {
    e.stopPropagation();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isOpen: false } : w));
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCmd.trim()) return;
    const cmd = currentCmd.trim();
    setCurrentCmd("");
    setTerminalCommands(prev => [
      ...prev,
      `pedro@os:~$ ${cmd}`,
      cmd === "help" ? "Available commands: clear, ls, status, uname, date, python, node" :
      cmd === "clear" ? "CLEAR" :
      cmd === "status" ? "Pedro OS Kernel: OK | Memory: 512MB / 4GB | CPU: 1 Core @ 2.5GHz" :
      cmd === "uname" ? "PedroOS Linux x86_64 GNU/Linux" :
      cmd === "date" ? new Date().toUTCString() :
      `Command not found: ${cmd}. Type 'help' for options.`
    ]);
    if (cmd === "clear") {
      setTerminalCommands(["Pedro OS v3.0 [Kernel 6.12-pedro]"]);
    }
  };

  return (
    <div className="relative h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-900 via-zinc-900 to-indigo-950 text-zinc-100 overflow-hidden font-sans select-none">
      {/* Desktop Grid Icons */}
      <div className="absolute inset-4 grid grid-cols-4 sm:grid-cols-6 gap-6 content-start z-0">
        {[
          { id: "terminal", name: "Pedro Terminal", icon: TerminalIcon },
          { id: "files", name: "File Explorer", icon: FolderTree },
          { id: "browser", name: "Web Browser", icon: Globe },
          { id: "code", name: "Code Studio", icon: Code },
          { id: "settings", name: "OS Settings", icon: Settings },
        ].map(app => {
          const Icon = app.icon;
          return (
            <div
              key={app.id}
              onClick={() => toggleWindow(app.id as WindowId)}
              className="group flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-white/10 cursor-pointer transition-all w-24 text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/80 backdrop-blur-md border border-indigo-400/30 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform text-white">
                <Icon className="w-7 h-7" />
              </div>
              <span className="text-xs font-medium text-zinc-200 drop-shadow">{app.name}</span>
            </div>
          );
        })}
      </div>

      {/* Active Windows Manager */}
      {windows.map(win => {
        if (!win.isOpen || win.isMinimized) return null;
        const Icon = win.icon;
        return (
          <div
            key={win.id}
            style={{ zIndex: win.zIndex }}
            onClick={() => {
              setWindows(prev => prev.map(w => w.id === win.id ? { ...w, zIndex: highestZ + 1 } : w));
              setHighestZ(prev => prev + 1);
            }}
            className="absolute top-12 left-12 w-[640px] h-[420px] bg-zinc-900/95 backdrop-blur-2xl border border-zinc-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in"
          >
            {/* Window Header */}
            <div className="h-10 bg-zinc-950 border-b border-zinc-800 px-4 flex items-center justify-between cursor-move">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                <Icon className="w-4 h-4 text-indigo-400" />
                {win.title}
              </div>
              <div className="flex items-center gap-1.5">
                <button className="w-3 h-3 rounded-full bg-yellow-500 hover:opacity-80"></button>
                <button className="w-3 h-3 rounded-full bg-green-500 hover:opacity-80"></button>
                <button onClick={(e) => closeWindow(win.id, e)} className="w-3 h-3 rounded-full bg-red-500 hover:opacity-80 flex items-center justify-center text-black font-bold text-[9px]">×</button>
              </div>
            </div>

            {/* Window Content */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col font-mono text-xs">
              {win.id === "terminal" && (
                <div className="flex-1 flex flex-col bg-zinc-950 rounded-xl p-3 border border-zinc-800">
                  <div className="flex-1 space-y-1.5 overflow-y-auto text-emerald-400">
                    {terminalCommands.map((c, i) => (
                      <div key={i} className="whitespace-pre-wrap">{c}</div>
                    ))}
                  </div>
                  <form onSubmit={handleTerminalSubmit} className="mt-3 flex items-center gap-2 border-t border-zinc-800 pt-2">
                    <span className="text-indigo-400">pedro@os:~$</span>
                    <input
                      type="text"
                      value={currentCmd}
                      onChange={(e) => setCurrentCmd(e.target.value)}
                      className="flex-1 bg-transparent border-0 text-zinc-100 focus:outline-none font-mono text-xs"
                      autoFocus
                    />
                  </form>
                </div>
              )}

              {win.id === "files" && (
                <div className="space-y-2 text-zinc-300 font-sans">
                  <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Pedro OS Filesystem (/home/pedro)</div>
                  {[
                    { name: "documents/", type: "folder", size: "--" },
                    { name: "science_notes.md", type: "file", size: "14 KB" },
                    { name: "math_formulas.py", type: "file", size: "8.2 KB" },
                    { name: "workspace.json", type: "file", size: "2.1 KB" },
                  ].map((f, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-800/40 border border-zinc-700/40 hover:bg-zinc-800/80 cursor-pointer">
                      <span className="flex items-center gap-2 font-medium">
                        {f.type === "folder" ? <FolderTree className="w-4 h-4 text-amber-400" /> : <FileText className="w-4 h-4 text-blue-400" />}
                        {f.name}
                      </span>
                      <span className="text-zinc-500 font-mono text-[11px]">{f.size}</span>
                    </div>
                  ))}
                </div>
              )}

              {win.id === "browser" && (
                <div className="flex-1 flex flex-col bg-white rounded-xl overflow-hidden">
                  <div className="bg-zinc-100 p-2 border-b flex items-center gap-2 text-zinc-600 text-xs font-sans">
                    <Globe className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="truncate">https://en.wikipedia.org/wiki/Education</span>
                  </div>
                  <iframe src="https://en.wikipedia.org/wiki/Education" className="flex-1 w-full border-0" title="Pedro OS Browser" />
                </div>
              )}

              {win.id === "code" && (
                <div className="flex-1 bg-zinc-950 text-indigo-300 rounded-xl p-3 border border-zinc-800 space-y-1">
                  <p className="text-zinc-500">// Pedro OS Code Studio - Live Execution</p>
                  <p className="text-pink-400">import <span className="text-zinc-100">pedro_os</span></p>
                  <p className="text-yellow-300">def <span className="text-blue-400">solve_study_problem</span>(topic):</p>
                  <p className="pl-4 text-emerald-400">agent = pedro_os.Agent(model="pedro-ai-v3")</p>
                  <p className="pl-4 text-zinc-200">return agent.search_and_solve(topic)</p>
                  <p className="text-zinc-500 mt-4"># Status: Ready for compilation</p>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* OS Taskbar */}
      <div className="absolute bottom-0 inset-x-0 h-12 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800/80 px-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold shadow-md">
            <Cpu className="w-4 h-4" />
          </div>
          <span className="font-bold text-xs tracking-tight text-zinc-200">Pedro OS v3.0</span>
        </div>

        <div className="flex items-center gap-2">
          {windows.filter(w => w.isOpen).map(w => {
            const Icon = w.icon;
            return (
              <button
                key={w.id}
                onClick={() => toggleWindow(w.id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 text-xs font-medium border border-zinc-700/50 shadow-sm transition-all"
              >
                <Icon className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">{w.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono">
          <span className="hidden sm:inline">Pedro OS Active</span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
      </div>
    </div>
  );
}
