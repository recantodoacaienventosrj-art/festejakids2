import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Users,
  CheckCircle,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useLocation } from "wouter";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { data: stats, isLoading: isLoadingStats } = trpc.dashboard.stats.useQuery();
  const { data: parties, isLoading: isLoadingParties } = trpc.parties.list.useQuery();

  if (isLoadingStats || isLoadingParties) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const upcomingParties = parties
    ?.filter((p) => p.partyDate && new Date(p.partyDate) > new Date())
    .sort((a, b) => new Date(a.partyDate!).getTime() - new Date(b.partyDate!).getTime())
    .slice(0, 5) || [];

  const fullyPaidParties = parties?.filter((p) => p.receivedValue >= p.partyValue) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-2">Visão geral do seu sistema de gestão de festas</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total de Festas */}
          <Card className="bg-white shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 mb-2">Total de Festas</p>
                  <p className="text-3xl font-bold text-slate-900">{parties?.length || 0}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Valor Total */}
          <Card className="bg-white shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 mb-2">Valor Total</p>
                  <p className="text-3xl font-bold text-slate-900">
                    {formatCurrency(stats?.totalValue || 0)}
                  </p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg">
                  <DollarSign className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Valor Recebido */}
          <Card className="bg-white shadow-sm border border-green-200 hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 mb-2">Valor Recebido</p>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(stats?.totalReceived || 0)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {stats?.totalValue ? Math.round((stats.totalReceived / stats.totalValue) * 100) : 0}% do total
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Valor Pendente */}
          <Card className="bg-white shadow-sm border border-orange-200 hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 mb-2">Valor Pendente</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {formatCurrency(stats?.totalPending || 0)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {stats?.totalValue ? Math.round((stats.totalPending / stats.totalValue) * 100) : 0}% do total
                  </p>
                </div>
                <div className="bg-orange-100 p-3 rounded-lg">
                  <TrendingDown className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Próximas Festas */}
          <Card className="bg-white shadow-sm border border-slate-200 lg:col-span-2">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Próximas Festas</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/festas")}
                >
                  Ver Todas
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingParties.length > 0 ? (
                <div className="space-y-3">
                  {upcomingParties.map((party) => {
                    const daysUntil = Math.ceil(
                      (new Date(party.partyDate!).getTime() - new Date().getTime()) /
                        (1000 * 60 * 60 * 24)
                    );
                    const isUrgent = daysUntil <= 7;

                    return (
                      <div
                        key={party.id}
                        className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900">{party.clientName}</p>
                            <p className="text-sm text-slate-600">{party.code}</p>
                          </div>
                          {isUrgent && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Urgente
                            </span>
                          )}
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600">
                            {formatDate(party.partyDate!)}
                          </span>
                          <span className="font-medium text-slate-900">
                            {daysUntil === 0
                              ? "Hoje"
                              : daysUntil === 1
                              ? "Amanhã"
                              : `Em ${daysUntil} dias`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-600">
                  Nenhuma festa agendada
                </div>
              )}
            </CardContent>
          </Card>

          {/* Festas Pagas */}
          <Card className="bg-white shadow-sm border border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Festas Pagas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <p className="text-4xl font-bold text-green-600 mb-2">
                  {fullyPaidParties.length}
                </p>
                <p className="text-sm text-slate-600 mb-4">
                  de {parties?.length || 0} festas
                </p>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-green-500 transition-all"
                    style={{
                      width: `${parties?.length ? (fullyPaidParties.length / parties.length) * 100 : 0}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-3">
                  {parties?.length
                    ? Math.round((fullyPaidParties.length / parties.length) * 100)
                    : 0}
                  % de taxa de conclusão
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-sm mt-6">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold mb-1">Ações Rápidas</h3>
                <p className="text-blue-100">Gerencie suas festas e pagamentos</p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => navigate("/festas/nova")}
                  className="gap-2"
                >
                  + Nova Festa
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => navigate("/pagamentos")}
                  className="gap-2"
                >
                  Gerenciar Pagamentos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
