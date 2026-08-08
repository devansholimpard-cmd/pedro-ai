import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import BrowserPreview from "./components/BrowserPreview";
import LiveBrowserStream from "./components/LiveBrowserStream";
import ManusComputer from "./components/ManusComputer";
import PedroOS from "./components/PedroOS";
import DashboardLayout from "./components/DashboardLayout";

function BrowserPage() {
  return (
    <DashboardLayout>
      <BrowserPreview />
    </DashboardLayout>
  );
}

function LiveBrowserPage() {
  return (
    <DashboardLayout>
      <LiveBrowserStream />
    </DashboardLayout>
  );
}

function ComputerPage() {
  return (
    <DashboardLayout>
      <PedroOS />
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/browser"} component={BrowserPage} />
      <Route path={"/live-browser"} component={LiveBrowserPage} />
      <Route path={"/computer"} component={ComputerPage} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
