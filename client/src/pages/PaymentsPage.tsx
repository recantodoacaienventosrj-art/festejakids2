import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Trash2, ArrowLeft } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { useState } from "react";

export default function PaymentsPage() {
  const { data: parties, isLoading: isLoadingParties } = trpc.parties.list.useQuery();
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  const selectedParty = parties?.find((p) => p.id === selectedPartyId);
  const { data: payments, refetch: refetchPayments } = trpc.payments.listByParty.useQuery(
    selectedPartyId!,
    { enabled: !!selectedPartyId }
  );

  const addPayment = trpc.payments.create.useMutation({
    onSuccess: () => {
      setPaymentAmount("");
      setShowAddPayment(false);
      refetchPayments();
    },
  });

  const deletePayment = trpc.payments.delete.useMutation({
    onSuccess: () => refetchPayments(),
  });

  if (isLoadingParties) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const pendingParties = parties?.filter((p) => p.receivedValue < p.partyValue) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <a href="/festas">
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
          </a>
          <h1 className="text-4xl font-bold text-slate-900">Gerenciar Pagamentos</h1>
          <p className="text-slate-600 mt-2">Registre e acompanhe os pagamentos das festas</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de Festas */}
          <Card className="bg-white shadow-sm lg:col-span-1">
            <CardHeader>
              <CardTitle>Festas com Pendência</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                {pendingParties.length === 0 ? (
                  <div className="p-4 text-center text-slate-600 text-sm">
                    Nenhuma festa com pendência
                  </div>
                ) : (
                  pendingParties.map((party) => {
                    const pendingValue = party.partyValue - party.receivedValue;
                    const isSelected = selectedPartyId === party.id;

                    return (
                      <button
                        key={party.id}
                        onClick={() => setSelectedPartyId(party.id)}
                        className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                          isSelected ? "bg-blue-50 border-l-4 border-l-blue-500" : ""
                        }`}
                      >
                        <div className="font-medium text-slate-900 text-sm">
                          {party.clientName}
                        </div>
                        <div className="text-xs text-slate-600 mt-1">{party.code}</div>
                        <div className="mt-2 flex justify-between items-center">
                          <span className="text-xs text-slate-600">Pendente:</span>
                          <span className="text-sm font-semibold text-orange-600">
                            {formatCurrency(pendingValue)}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* Detalhes e Pagamentos */}
          <div className="lg:col-span-2 space-y-6">
            {selectedParty ? (
              <>
                {/* Resumo da Festa */}
                <Card className="bg-white shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-2xl">{selectedParty.clientName}</CardTitle>
                    <p className="text-slate-600 mt-1">Código: {selectedParty.code}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-xs text-slate-600 mb-1">Valor Total</p>
                        <p className="text-2xl font-bold text-slate-900">
                          {formatCurrency(selectedParty.partyValue)}
                        </p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <p className="text-xs text-slate-600 mb-1">Recebido</p>
                        <p className="text-2xl font-bold text-green-600">
                          {formatCurrency(selectedParty.receivedValue)}
                        </p>
                      </div>
                      <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <p className="text-xs text-slate-600 mb-1">Pendente</p>
                        <p className="text-2xl font-bold text-orange-600">
                          {formatCurrency(
                            selectedParty.partyValue - selectedParty.receivedValue
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Barra de Progresso */}
                    <div className="mt-6">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-600">Progresso de Pagamento</span>
                        <span className="font-semibold text-slate-900">
                          {Math.round(
                            (selectedParty.receivedValue / selectedParty.partyValue) * 100
                          )}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                          className="h-3 rounded-full bg-blue-500 transition-all"
                          style={{
                            width: `${Math.round(
                              (selectedParty.receivedValue / selectedParty.partyValue) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Adicionar Pagamento */}
                <Card className="bg-white shadow-sm">
                  <CardHeader className="flex justify-between items-center">
                    <CardTitle>Adicionar Pagamento</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {showAddPayment ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-900 mb-2">
                            Valor do Pagamento (R$)
                          </label>
                          <input
                            type="number"
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => {
                              if (paymentAmount && parseFloat(paymentAmount) > 0) {
                                addPayment.mutate({
                                  partyId: selectedPartyId!,
                                  amount: Math.round(parseFloat(paymentAmount) * 100),
                                });
                              }
                            }}
                            disabled={addPayment.isPending}
                            className="flex-1 gap-2"
                          >
                            {addPayment.isPending && (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            )}
                            Registrar Pagamento
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setShowAddPayment(false);
                              setPaymentAmount("");
                            }}
                            className="flex-1"
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        onClick={() => setShowAddPayment(true)}
                        className="w-full gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Novo Pagamento
                      </Button>
                    )}
                  </CardContent>
                </Card>

                {/* Histórico de Pagamentos */}
                <Card className="bg-white shadow-sm">
                  <CardHeader>
                    <CardTitle>Histórico de Pagamentos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {payments && payments.length > 0 ? (
                      <div className="space-y-3">
                        {payments.map((payment) => (
                          <div
                            key={payment.id}
                            className="flex justify-between items-center p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                          >
                            <div>
                              <p className="font-semibold text-slate-900">
                                {formatCurrency(payment.amount)}
                              </p>
                              <p className="text-sm text-slate-600">
                                {formatDateTime(payment.paymentDate)}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => {
                                if (
                                  confirm("Tem certeza que deseja deletar este pagamento?")
                                ) {
                                  deletePayment.mutate(payment.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-slate-600">
                        Nenhum pagamento registrado
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="bg-white shadow-sm">
                <CardContent className="pt-12 pb-12 text-center">
                  <p className="text-slate-600">
                    Selecione uma festa para gerenciar seus pagamentos
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
