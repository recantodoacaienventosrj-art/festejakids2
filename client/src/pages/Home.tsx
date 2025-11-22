import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, TrendingUp, Users } from "lucide-react";
import { APP_TITLE, getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <a href="/dashboard">
                  <Button variant="outline">Dashboard</Button>
                </a>
                <a href="/festas">
                  <Button>Minhas Festas</Button>
                </a>
                <Button variant="ghost" onClick={() => logout()}>
                  Sair
                </Button>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button>Entrar</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-slate-900 mb-4">
            Gerencie Suas Festas com Facilidade
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Sistema completo para controlar eventos, pagamentos e convidados
          </p>
          {isAuthenticated ? (
            <div className="flex justify-center gap-4">
              <a href="/dashboard">
                <Button size="lg" className="gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Ver Dashboard
                </Button>
              </a>
              <a href="/festas">
                <Button size="lg" variant="outline" className="gap-2">
                  <Calendar className="w-5 h-5" />
                  Minhas Festas
                </Button>
              </a>
            </div>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg">Comece Agora</Button>
            </a>
          )}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
            <Calendar className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Gestao de Eventos
            </h3>
            <p className="text-slate-600">
              Organize todas as suas festas em um unico lugar com informacoes
              completas de clientes e datas.
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
            <TrendingUp className="w-12 h-12 text-green-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Controle de Pagamentos
            </h3>
            <p className="text-slate-600">
              Acompanhe todos os pagamentos, parcelas e valores pendentes de
              forma clara e organizada.
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
            <Users className="w-12 h-12 text-purple-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Gestao de Convidados
            </h3>
            <p className="text-slate-600">
              Registre o numero de convidados e informacoes de contato dos
              clientes para melhor comunicacao.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
