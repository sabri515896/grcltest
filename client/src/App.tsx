import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HomePage from "@/pages/HomePage";
import ArticlePage from "@/pages/ArticlePage";
import CreateArticlePage from "@/pages/CreateArticlePage";
import AnalysisDashboard from "@/pages/AnalysisDashboard";
import Import from "@/pages/import";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/import" component={Import} />
      <Route path="/article/new" component={CreateArticlePage} />
      <Route path="/article/:id" component={ArticlePage} />
      <Route path="/analysis/:articleId/:type" component={AnalysisDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
