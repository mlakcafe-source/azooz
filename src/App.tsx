import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter as Router, Routes, Route } from "react-router-dom"; // تغيير هنا
import { AppProvider } from "@/contexts/AppContext";
import { Layout } from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Clients from "./pages/Clients";
import Contracts from "./pages/Contracts";
import Payments from "./pages/Payments";
import Maintenance from "./pages/Maintenance";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
    <QueryClientProvider client={queryClient}>
        <TooltipProvider>
            <AppProvider>
                <Toaster />
                <Sonner />
                <Router> {/* تغيير من BrowserRouter إلى Router (HashRouter) */}
                    <Layout>
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/properties" element={<Properties />} />
                            <Route path="/clients" element={<Clients />} />
                            <Route path="/contracts" element={<Contracts />} />
                            <Route path="/payments" element={<Payments />} />
                            <Route path="/maintenance" element={<Maintenance />} />
                            <Route path="/index" element={<Index />} />
                            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Layout>
                </Router>
            </AppProvider>
        </TooltipProvider>
    </QueryClientProvider>
);

export default App;