import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location"; // Use hash location for GitHub Pages support
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { LayoutShell } from "@/components/layout-shell";

// Pages
import Home from "@/pages/Home";
import Scout from "@/pages/Scout";
import Analysis from "@/pages/Analysis";
import Compare from "@/pages/Compare";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";

function AppRouter() {
  return (
    <LayoutShell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/scout" component={Scout} />
        <Route path="/analysis" component={Analysis} />
        <Route path="/compare" component={Compare} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </LayoutShell>
  );
}

function App() {
  // Using hash location hook for GitHub Pages compatibility
  // GitHub Pages doesn't support HTML5 pushState history well without a SPA hack
  // Hash routing (#/page) is the safest bet for static hosting
  const [location] = useHashLocation();

  return (
    <ThemeProvider defaultTheme="dark">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          {/* Injecting the hash location hook into Router */}
          <Router hook={useHashLocation}>
            <AppRouter />
          </Router>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
