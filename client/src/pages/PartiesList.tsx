import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Eye, Trash2 } from "lucide-react";
import { formatCurrency, formatDate, calculatePaymentPercentage } from "@/lib/utils";
import { useState } from "react";

export default function PartiesList() {
  const { data: parties, isLoading, refetch } = trpc.parties.list.useQuery();
  const deleteParty = trpc.parties.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const [searchTerm, setSearchTerm] = useState("");

  const filteredParties = parties?.filter((party) =>
    party.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    party.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Festas</h1>
            <p className="text-slate-600 mt-2">
              {filteredParties.length} de {parties?.length || 0} festas
            </p>
          </div>
          <a href="/festas/nova">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Nova Festa
            </Button>
          </a>
        </div>

        {/* Search Bar */}
        <Card className="bg-white shadow-sm mb-6">
          <CardContent className="pt-6">
            <input
              type="text"
              placeholder="Buscar por nome do cliente ou código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </CardContent>
        </Card>

        {/* Parties Table */}
        <Card className="bg-white shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle>Lista de Festas</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filteredParties.length === 0 ? (
              <div className="p-8 text-center text-slate-600">
                Nenhuma festa encontrada
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                        Data da Festa
                      </th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                        Valor
                      </th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                        Recebido
                      </th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">
                        Progresso
                      </th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredParties.map((party) => {
                      const percentage = calculatePaymentPercentage(
                        party.receivedValue,
                        party.partyValue
                      );
                      const isFullyPaid = percentage === 100;

                      return (
                        <tr
                          key={party.id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-6 py-4 text-sm font-medium text-slate-900">
                            {party.code}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {party.clientName}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {party.partyDate
                              ? formatDate(party.partyDate)
                              : "Não agendada"}
                          </td>
                          <td className="px-6 py-4 text-sm text-right text-slate-900 font-medium">
                            {formatCurrency(party.partyValue)}
                          </td>
                          <td className="px-6 py-4 text-sm text-right">
                            <span
                              className={`font-medium ${
                                isFullyPaid ? "text-green-600" : "text-orange-600"
                              }`}
                            >
                              {formatCurrency(party.receivedValue)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-slate-200 rounded-full h-2 max-w-xs">
                                <div
                                  className={`h-2 rounded-full transition-all ${
                                    isFullyPaid ? "bg-green-500" : "bg-blue-500"
                                  }`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-600 w-8 text-right">
                                {percentage}%
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex justify-center gap-2">
                              <a href={`/festas/${party.id}`}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </a>
                              <a href={`/festas/${party.id}/editar`}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1 text-blue-600"
                                >
                                  Edit
                                </Button>
                              </a>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1 text-red-600 hover:text-red-700"
                                onClick={() => {
                                  if (
                                    confirm(
                                      "Tem certeza que deseja deletar esta festa?"
                                    )
                                  ) {
                                    deleteParty.mutate(party.id);
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
