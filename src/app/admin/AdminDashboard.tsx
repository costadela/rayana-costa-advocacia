"use client";

import { useEffect, useState } from "react";
import { formatarTelefone, linkWhatsApp } from "@/lib/site";

type LeadStatus = "novo" | "contatado" | "sem_resposta" | "cliente";

type Lead = {
  id: string;
  nome: string;
  whatsapp: string;
  email: string;
  caso: string;
  status: LeadStatus;
  anotacao: string | null;
  createdAt: string;
};

const LEAD_STATUSES: LeadStatus[] = ["novo", "contatado", "sem_resposta", "cliente"];

const STATUS_LABEL: Record<LeadStatus, string> = {
  novo: "Novo",
  contatado: "Mensagem enviada",
  sem_resposta: "Sem resposta",
  cliente: "Contratado",
};

const STATUS_COLOR: Record<LeadStatus, string> = {
  novo: "bg-red-500",
  contatado: "bg-blue-400",
  sem_resposta: "bg-gray-400",
  cliente: "bg-green-400",
};

const ANOTACAO_MAX = 2000;

function formatarDataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [actionError, setActionError] = useState("");

  // Painel lateral
  const [leadAbertoId, setLeadAbertoId] = useState<string | null>(null);
  const [anotacaoRascunho, setAnotacaoRascunho] = useState("");
  const [salvandoAnotacao, setSalvandoAnotacao] = useState(false);
  const [anotacaoSalva, setAnotacaoSalva] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Exclusão
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState(false);

  const leadAberto = leads.find((lead) => lead.id === leadAbertoId) ?? null;
  const anotacaoAlterada = leadAberto !== null && anotacaoRascunho !== (leadAberto.anotacao ?? "");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/leads")
      .then((res) => {
        if (!res.ok) throw new Error("Falha ao buscar dados");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setLeads(Array.isArray(data.leads) ? data.leads : []);
        }
      })
      .catch((error: unknown) => {
        console.error("Erro ao carregar leads:", error);
        if (!cancelled) {
          setActionError(
            error instanceof Error ? error.message : "Não foi possível carregar os leads."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fecha o painel lateral com a tecla Esc
  useEffect(() => {
    if (!leadAbertoId) return;

    function aoApertarTecla(e: KeyboardEvent) {
      if (e.key === "Escape" && !leadToDelete) fecharLead();
    }

    window.addEventListener("keydown", aoApertarTecla);
    return () => window.removeEventListener("keydown", aoApertarTecla);
  });

  function abrirLead(lead: Lead) {
    setActionError("");
    setLeadAbertoId(lead.id);
    setAnotacaoRascunho(lead.anotacao ?? "");
    setAnotacaoSalva(false);
  }

  function fecharLead() {
    if (anotacaoAlterada && !window.confirm("A anotação não foi salva. Fechar mesmo assim?")) {
      return;
    }
    setLeadAbertoId(null);
    setActionError("");
  }

  async function atualizarLead(id: string, dados: { status?: LeadStatus; anotacao?: string }) {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "Não foi possível salvar a alteração.");
    }
  }

  async function updateStatus(id: string, status: LeadStatus) {
    setActionError("");
    setUpdatingStatus(true);
    try {
      await atualizarLead(id, { status });
      setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, status } : lead)));
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      setActionError(
        error instanceof Error ? error.message : "Não foi possível atualizar o status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function salvarAnotacao() {
    if (!leadAberto) return;

    setActionError("");
    setSalvandoAnotacao(true);
    try {
      const texto = anotacaoRascunho.trim();
      await atualizarLead(leadAberto.id, { anotacao: texto });
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadAberto.id ? { ...lead, anotacao: texto === "" ? null : texto } : lead
        )
      );
      setAnotacaoRascunho(texto);
      setAnotacaoSalva(true);
    } catch (error) {
      console.error("Erro ao salvar anotação:", error);
      setActionError(
        error instanceof Error ? error.message : "Não foi possível salvar a anotação."
      );
    } finally {
      setSalvandoAnotacao(false);
    }
  }

  async function confirmDeleteLead() {
    if (!leadToDelete) return;

    setDeletingLead(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/leads/${leadToDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Não foi possível excluir o lead.");
      }

      setLeads((prev) => prev.filter((lead) => lead.id !== leadToDelete.id));
      setLeadToDelete(null);
      setLeadAbertoId(null);
    } catch (error) {
      console.error("Erro ao excluir lead:", error);
      setActionError(
        error instanceof Error ? error.message : "Não foi possível excluir o lead."
      );
    } finally {
      setDeletingLead(false);
    }
  }

  const filtered = leads.filter((l) => {
    const termo = search.toLowerCase();
    const matchesSearch =
      l.nome.toLowerCase().includes(termo) || l.email.toLowerCase().includes(termo);
    const matchesStatus = filterStatus === "todos" || l.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  function exportCsv() {
    if (filtered.length === 0) return;

    const csvCell = (value: string) => {
      const safeValue = /^[\s\u0000-\u001F]*[=+\-@]/u.test(value) ? `'${value}` : value;
      return `"${safeValue.replace(/"/g, '""')}"`;
    };

    const header = "Nome,WhatsApp,Email,Caso,Status,Anotação,Data\n";
    const rows = filtered
      .map((l) =>
        [
          csvCell(l.nome),
          csvCell(l.whatsapp),
          csvCell(l.email),
          csvCell(l.caso),
          csvCell(STATUS_LABEL[l.status]),
          csvCell(l.anotacao ?? ""),
          csvCell(new Date(l.createdAt).toLocaleString("pt-BR")),
        ].join(",")
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">Gerenciamento de Leads</h2>
        <p className="text-xs text-offwhite/60 pt-1">
          Clique em um lead para ver o caso completo, mudar o status e fazer anotações
        </p>
      </div>

      {/* Filtros e Busca */}
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou e-mail"
          className="flex-1 bg-black border border-gold/20 rounded-md px-4 py-2.5 text-offwhite placeholder:text-offwhite/40 focus:outline-none focus:border-gold transition-colors text-sm"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-black border border-gold/20 rounded-md px-4 py-2.5 text-offwhite focus:outline-none focus:border-gold transition-colors text-sm cursor-pointer"
        >
          <option value="todos">Todos os status</option>
          {LEAD_STATUSES.map((status) => (
            <option key={status} value={status} className="bg-black text-offwhite">
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
        <button
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="px-5 py-2.5 border border-gold/40 text-gold rounded-md hover:bg-gold hover:text-black transition-colors text-sm font-medium disabled:opacity-30 cursor-pointer whitespace-nowrap"
        >
          Exportar CSV
        </button>
      </div>

      {actionError && !leadAberto && (
        <p role="alert" className="text-sm text-red-400">
          {actionError}
        </p>
      )}

      {/* Tabela de Leads */}
      {loading ? (
        <p className="text-offwhite/50 text-center py-12 text-sm">Carregando informações...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-gold/15 rounded-lg bg-black">
          <p className="text-offwhite/60 text-sm">Nenhum lead encontrado.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gold/15 rounded-lg bg-black">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gold/15 text-left text-offwhite/60 bg-gold/5">
                <th className="px-4 py-3 font-normal">Nome</th>
                <th className="px-4 py-3 font-normal">Contato</th>
                <th className="px-4 py-3 font-normal">Caso</th>
                <th className="px-4 py-3 font-normal">Data</th>
                <th className="px-4 py-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => abrirLead(lead)}
                  className="border-b border-gold/10 last:border-0 hover:bg-gold/5 transition-colors cursor-pointer"
                >
                  <td className="px-4 py-4 align-top">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirLead(lead);
                      }}
                      className="text-offwhite font-medium text-left hover:text-gold focus-ring cursor-pointer"
                    >
                      {lead.nome}
                    </button>
                    {lead.anotacao && (
                      <span className="block text-[10px] text-gold/70 pt-1 uppercase tracking-wider">
                        Com anotação
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top">
                    <span className="text-gold block font-medium">
                      {formatarTelefone(lead.whatsapp)}
                    </span>
                    <span className="text-offwhite/60 text-xs">{lead.email}</span>
                  </td>
                  <td className="px-4 py-4 text-offwhite/80 align-top max-w-xs">
                    <p className="line-clamp-2 text-xs leading-relaxed">{lead.caso}</p>
                  </td>
                  <td className="px-4 py-4 text-offwhite/60 align-top whitespace-nowrap text-xs">
                    {new Date(lead.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-4 py-4 align-top">
                    <span className="inline-flex items-center gap-2 text-xs text-offwhite whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_COLOR[lead.status]}`}
                      />
                      {STATUS_LABEL[lead.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Painel lateral do lead */}
      {leadAberto && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={fecharLead}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-titulo"
                       className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg border border-gold/20 bg-black shadow-2xl"
          >
            <div className="p-6 sm:p-8 space-y-8">
              {/* Cabeçalho */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 id="lead-titulo" className="font-serif text-2xl text-offwhite">
                    {leadAberto.nome}
                  </h3>
                  <p className="text-xs text-offwhite/50 pt-1">
                    Recebido em {formatarDataHora(leadAberto.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fecharLead}
                  aria-label="Fechar"
                  className="text-offwhite/60 hover:text-offwhite text-2xl leading-none cursor-pointer focus-ring"
                >
                  ×
                </button>
              </div>

              {/* Contato */}
              <section className="space-y-3">
                <h4 className="text-[11px] text-gold uppercase tracking-widest">Contato</h4>
                <div className="space-y-1 text-sm">
                  <p className="text-offwhite">{formatarTelefone(leadAberto.whatsapp)}</p>
                  <a
                    href={`mailto:${leadAberto.email}`}
                    className="text-offwhite/70 hover:text-gold transition-colors break-all"
                  >
                    {leadAberto.email}
                  </a>
                </div>
                <a
                  href={linkWhatsApp(leadAberto.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-5 py-2.5 bg-gold text-bg font-medium rounded-md hover:bg-goldSoft transition-colors text-sm"
                >
                  Chamar no WhatsApp
                </a>
              </section>

              {/* Status */}
              <section className="space-y-3">
                <h4 className="text-[11px] text-gold uppercase tracking-widest">Status</h4>
                <div role="radiogroup" aria-label="Status do lead" className="grid grid-cols-2 gap-2">
                  {LEAD_STATUSES.map((status) => {
                    const ativo = leadAberto.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        role="radio"
                        aria-checked={ativo}
                        disabled={updatingStatus}
                        onClick={() => !ativo && updateStatus(leadAberto.id, status)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-md border text-xs text-left transition-colors cursor-pointer disabled:opacity-60 ${
                          ativo
                            ? "border-gold bg-gold/10 text-offwhite"
                            : "border-gold/15 text-offwhite/60 hover:border-gold/40 hover:text-offwhite"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_COLOR[status]}`}
                        />
                        {STATUS_LABEL[status]}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Caso completo */}
              <section className="space-y-3">
                <h4 className="text-[11px] text-gold uppercase tracking-widest">Caso</h4>
                              <p className="text-sm text-offwhite/85 leading-relaxed whitespace-pre-wrap wrap-break-word">
                  {leadAberto.caso}
                </p>
              </section>

              {/* Anotação interna */}
              <section className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h4 className="text-[11px] text-gold uppercase tracking-widest">
                    Anotação interna
                  </h4>
                  <span className="text-[10px] text-offwhite/40">
                    {anotacaoRascunho.length}/{ANOTACAO_MAX}
                  </span>
                </div>
                <textarea
                  value={anotacaoRascunho}
                  onChange={(e) => {
                    setAnotacaoRascunho(e.target.value);
                    setAnotacaoSalva(false);
                  }}
                  maxLength={ANOTACAO_MAX}
                  rows={5}
                  placeholder="Ex.: liguei dia 10, retornar na segunda."
                  className="w-full bg-black border border-gold/20 rounded-md px-4 py-3 text-sm text-offwhite placeholder:text-offwhite/35 focus:outline-none focus:border-gold transition-colors resize-y"
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={salvarAnotacao}
                    disabled={!anotacaoAlterada || salvandoAnotacao}
                    className="px-4 py-2 border border-gold/40 text-gold rounded-md hover:bg-gold hover:text-black transition-colors text-xs font-medium cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gold"
                  >
                    {salvandoAnotacao ? "Salvando..." : "Salvar anotação"}
                  </button>
                  {anotacaoSalva && !anotacaoAlterada && (
                    <span role="status" className="text-xs text-green-400">
                      Anotação salva.
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-offwhite/40">
                  Visível só no painel. O cliente nunca vê esta anotação.
                </p>
              </section>

              {actionError && (
                <p role="alert" className="text-sm text-red-400">
                  {actionError}
                </p>
              )}

              {/* Excluir */}
              <section className="pt-6 border-t border-gold/10">
                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setLeadToDelete(leadAberto);
                  }}
                  className="text-xs text-red-400 hover:text-red-300 underline underline-offset-2 cursor-pointer"
                >
                  Excluir este lead
                </button>
              </section>
            </div>
          </aside>
        </div>
      )}

      {/* Confirmação de exclusão */}
      {leadToDelete && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-lead-title"
            className="bg-black border border-red-500/30 rounded-lg p-6 max-w-sm w-full space-y-4 shadow-2xl"
          >
            <h3 id="delete-lead-title" className="font-serif text-lg text-offwhite">
              Excluir lead?
            </h3>
            <p className="text-xs text-offwhite/70 leading-relaxed">
              O lead de {leadToDelete.nome} será removido permanentemente, junto com a anotação.
            </p>
            {actionError && (
              <p role="alert" className="text-sm text-red-400">
                {actionError}
              </p>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActionError("");
                  setLeadToDelete(null);
                }}
                disabled={deletingLead}
                className="px-4 py-2 border border-gold/20 text-offwhite/80 hover:text-offwhite rounded-md text-xs cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteLead}
                disabled={deletingLead}
                className="px-4 py-2 bg-red-500/80 hover:bg-red-500 text-white font-medium rounded-md text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {deletingLead ? "Excluindo..." : "Sim, excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}