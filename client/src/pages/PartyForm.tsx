import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { formatDate } from "@/lib/utils";

export default function PartyForm() {
  const params = useParams();
  const [, navigate] = useLocation();
  const partyId = params.id ? parseInt(params.id as string) : null;

  const { data: party, isLoading: isLoadingParty } = trpc.parties.get.useQuery(
    partyId!,
    { enabled: !!partyId }
  );

  const createParty = trpc.parties.create.useMutation({
    onSuccess: () => navigate("/festas"),
  });

  const updateParty = trpc.parties.update.useMutation({
    onSuccess: () => navigate("/festas"),
  });

  const [formData, setFormData] = useState({
    code: "",
    clientName: "",
    closingDate: "",
    partyDate: "",
    partyValue: "",
    guests: "",
    phone: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (party) {
      setFormData({
        code: party.code,
        clientName: party.clientName,
        closingDate: party.closingDate
          ? new Date(party.closingDate).toISOString().split("T")[0]
          : "",
        partyDate: party.partyDate
          ? new Date(party.partyDate).toISOString().split("T")[0]
          : "",
        partyValue: (party.partyValue / 100).toString(),
        guests: party.guests?.toString() || "",
        phone: party.phone || "",
        notes: party.notes || "",
      });
    }
  }, [party]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) newErrors.code = "Código é obrigatório";
    if (!formData.clientName.trim()) newErrors.clientName = "Nome do cliente é obrigatório";
    if (!formData.closingDate) newErrors.closingDate = "Data de fechamento é obrigatória";
    if (!formData.partyValue || parseFloat(formData.partyValue) <= 0)
      newErrors.partyValue = "Valor da festa deve ser maior que zero";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      code: formData.code,
      clientName: formData.clientName,
      closingDate: new Date(formData.closingDate),
      partyDate: formData.partyDate ? new Date(formData.partyDate) : null,
      partyValue: Math.round(parseFloat(formData.partyValue) * 100),
      guests: formData.guests ? parseInt(formData.guests) : null,
      phone: formData.phone || null,
      notes: formData.notes || null,
      receivedValue: 0,
    };

    if (partyId) {
      updateParty.mutate({
        id: partyId,
        ...payload,
      });
    } else {
      createParty.mutate(payload);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  if (isLoadingParty) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const isEditing = !!partyId;
  const isSubmitting = createParty.isPending || updateParty.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <a href="/festas">
          <Button variant="ghost" className="gap-2 mb-6">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
        </a>

        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-3xl">
              {isEditing ? "Editar Festa" : "Nova Festa"}
            </CardTitle>
            <p className="text-slate-600 mt-2">
              {isEditing
                ? "Atualize as informações da festa"
                : "Registre uma nova festa no sistema"}
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Código */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Código da Festa *
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="Ex: 061725TH"
                  disabled={isEditing}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
                {errors.code && (
                  <p className="text-red-600 text-sm mt-1">{errors.code}</p>
                )}
              </div>

              {/* Nome do Cliente */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  placeholder="Ex: João Silva"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.clientName && (
                  <p className="text-red-600 text-sm mt-1">{errors.clientName}</p>
                )}
              </div>

              {/* Datas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Data de Fechamento *
                  </label>
                  <input
                    type="date"
                    name="closingDate"
                    value={formData.closingDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.closingDate && (
                    <p className="text-red-600 text-sm mt-1">{errors.closingDate}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Data da Festa
                  </label>
                  <input
                    type="date"
                    name="partyDate"
                    value={formData.partyDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Valor e Convidados */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Valor da Festa (R$) *
                  </label>
                  <input
                    type="number"
                    name="partyValue"
                    value={formData.partyValue}
                    onChange={handleChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.partyValue && (
                    <p className="text-red-600 text-sm mt-1">{errors.partyValue}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Número de Convidados
                  </label>
                  <input
                    type="number"
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    placeholder="Ex: 100"
                    min="0"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Telefone */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Telefone do Cliente
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Ex: (11) 99999-9999"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Notas */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Notas Adicionais
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Adicione qualquer informação relevante sobre a festa..."
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Botões */}
              <div className="flex gap-4 pt-6">
                <a href="/festas" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Cancelar
                  </Button>
                </a>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 gap-2"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isEditing ? "Atualizar Festa" : "Criar Festa"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
