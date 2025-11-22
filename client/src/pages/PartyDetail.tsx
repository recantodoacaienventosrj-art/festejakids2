import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Phone, Users, Calendar } from "lucide-react";
import { formatCurrency, formatDate, calculatePaymentPercentage } from "@/lib/utils";
import { useState } from "react";

export default function PartyDetail() {
  const params = useParams();
  const partyId = parseInt(params.id as string);

  const { data: party, isLoading } = trpc.parties.get.useQuery(partyId);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  const addPayment = trpc.payments.create.useMutation({
    onSuccess: () => {
      setPaymentAmount("");
      setShowPaymentForm(false);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (!party) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-4xl mx-auto">
          <a href="/festas">
            <Button variant="ghost" className="gap-2 mb-6">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
          </a>
          <div className="text-center text-slate-600">Festa não encontrada</div>
        </div>
      </div>
    );
  }

  const percentage = calculatePaymentPercentage(party.receivedValue, party.partyValue);
  const pendingValue = party.partyValue - party.receivedValue;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        <a href="/festas">
          <Button variant="ghost" className="gap-2 mb-6">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
        </a>

        {/* Header Card */}
        <Card className="bg-white shadow-sm mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl">{party.clientName}</CardTitle>
                <p className="text-slate-600 mt-2">Código: {party.code}</p>
              </div>
              <div
                className={`px-4 py-2 rounded-full text-white font-semibold ${
                  percentage === 100 ? "bg-green-500" : "bg-orange-500"
                }`}
              >
                {percentage === 100 ? "Pago" : `${percentage}% Pago`}
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Info */}
            <div className="space-y-4">
              {party.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Telefone</p>
                    <p className="font-medium text-slate-900">{party.phone}</p>
                  </div>
                </div>
              )}
              {party.guests && (
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Convidados</p>
                    <p className="font-medium text-slate-900">{party.guests}</p>
                  </div>
                </div>
              )}
              {party.partyDate && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Data da Festa</p>
                    <p className="font-medium text-slate-900">
                      {formatDate(party.partyDate)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Financial Summary */}
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-sm text-slate-600">Valor Total</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(party.partyValue)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm text-slate-600">Recebido</p>
                  <p className="text-xl font-bold text-green-600">
                    {formatCurrency(party.receivedValue)}
                  </p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <p className="text-sm text-slate-600">Pendente</p>
                  <p className="text-xl font-bold text-orange-600">
                    {formatCurrency(pendingValue)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Bar */}
        <Card className="bg-white shadow-sm mb-6">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Progresso de Pagamento</span>
                <span className="font-semibold text-slate-900">{percentage}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    percentage === 100 ? "bg-green-500" : "bg-blue-500"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payments Section */}
        <Card className="bg-white shadow-sm">
          <CardHeader className="flex justify-between items-center">
            <CardTitle>Histórico de Pagamentos</CardTitle>
            {pendingValue > 0 && (
              <Button
                onClick={() => setShowPaymentForm(!showPaymentForm)}
                className="gap-2"
              >
                {showPaymentForm ? "Cancelar" : "+ Adicionar Pagamento"}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {showPaymentForm && (
              <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">
                      Valor do Pagamento
                    </label>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      if (paymentAmount && parseFloat(paymentAmount) > 0) {
                        addPayment.mutate({
                          partyId,
                          amount: Math.round(parseFloat(paymentAmount) * 100),
                        });
                      }
                    }}
                    className="w-full"
                  >
                    Registrar Pagamento
                  </Button>
                </div>
              </div>
            )}

            {party.payments && party.payments.length > 0 ? (
              <div className="space-y-3">
                {party.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex justify-between items-center p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {formatCurrency(payment.amount)}
                      </p>
                      <p className="text-sm text-slate-600">
                        {formatDate(payment.paymentDate)}
                      </p>
                    </div>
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
      </div>
    </div>
  );
}
