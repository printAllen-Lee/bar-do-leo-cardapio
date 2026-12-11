/**
 * Raiz do app: monta os "providers" (serviços globais) e define as rotas.
 *
 *  - QueryClientProvider: cache de requisições (TanStack Query);
 *  - TooltipProvider:     necessário para os tooltips do shadcn/Radix;
 *  - MenuProvider:        itens do cardápio compartilhados por todas as telas;
 *  - Toaster/Sonner:      avisos curtos na tela ("Foto enviada!", erros...).
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MenuProvider } from "@/context/MenuContext";
import BarDoLeo from "./pages/Index";
import Admin from "./pages/Admin";
import Promocoes from "./pages/Promocoes";
import Validacao from "./pages/Validacao";
import Instalar from "./pages/Instalar";
import NotFound from "./pages/NotFound";

/** Cliente do cache de requisições (uma instância para o app todo). */
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <MenuProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<BarDoLeo />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/promocoes" element={<Promocoes />} />
            <Route path="/validacao" element={<Validacao />} />
            <Route path="/instalar" element={<Instalar />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </MenuProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
