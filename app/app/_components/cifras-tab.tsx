"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiMoreVertical,
  FiTrash2,
  FiEdit2,
  FiGlobe,
  FiShare2,
  FiSearch,
  FiDownload,
} from "react-icons/fi";
import { downloadCifraPDF } from "@/lib/pdf/export-pdf";
import { FaLock } from "react-icons/fa6";
import { HiFolder } from "react-icons/hi";
import { toast } from "sonner";

import { IoMdMusicalNote } from "react-icons/io";
import { PiMicrophoneStageFill } from "react-icons/pi";
import { AddToListaSheet } from "./add-to-lista-sheet"
import { ExportListModal } from "./export-list-modal";

type Filter = "all" | "private" | "public";

type Cifra = {
  id: string;
  title: string;
  artist: string | null;
  key: string | null;
  capo: number;
  isPublic: boolean;
  slug: string | null;
  updatedAt: string;
  content: string;
};

type Lista = {
  id: string;
  name: string;
  cifraIds: string[];
};

type Props = {
  cifras: Cifra[];
  username: string;
  lists: Lista[];
  onDelete: (id: string) => void;
  onTogglePublic: (id: string) => void;
};

export function CifrasTab({ cifras, username, lists, onDelete, onTogglePublic }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    bottom: number;
    right: number;
    openUpward: boolean;
  } | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [addToListaCifraId, setAddToListaCifraId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);

  function handleFilterChange(newFilter: Filter) {
    setFilter(newFilter);
    setSearch("");
  }

  function handleListFilterChange(id: string) {
    setSelectedListId(prev => prev === id ? null : id);
    setSearch("");
  }

  function closeMenu() {
    setMenuOpenId(null);
    setMenuPosition(null);
  }

  function handleMenuToggle(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();

    if (menuOpenId === id) {
      closeMenu();
      return;
    }

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const TAB_NAV_HEIGHT = 64;
    const DROPDOWN_HEIGHT = 260;
    const spaceBelow = window.innerHeight - rect.bottom - TAB_NAV_HEIGHT;
    const openUpward = spaceBelow < DROPDOWN_HEIGHT;

    setMenuPosition({
      top: rect.bottom + 8,
      bottom: window.innerHeight - rect.top + 8,
      right: window.innerWidth - rect.right,
      openUpward,
    });
    setMenuOpenId(id);
  }

  function handleConfirmDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    closeMenu();
    setConfirmingId(id);
  }

  function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    setConfirmingId(null);
    onDelete(id);
  }

  function handleCancel(e: React.MouseEvent) {
    e.preventDefault();
    setConfirmingId(null);
  }

  function handleTogglePublic(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    closeMenu();
    onTogglePublic(id);
  }

  function handleAddToLista(e: React.MouseEvent, id: string) {
    e.preventDefault()
    e.stopPropagation()
    closeMenu()
    setAddToListaCifraId(id)
  }

  async function handleExportPDF(e: React.MouseEvent, cifra: Cifra) {
    e.preventDefault()
    e.stopPropagation()
    closeMenu()
    setExportingId(cifra.id)
    try {
      await downloadCifraPDF({
        title: cifra.title,
        artist: cifra.artist,
        key: cifra.key,
        capo: cifra.capo,
        content: cifra.content,
      })
    } finally {
      setExportingId(null)
    }
  }

  async function handleShare(e: React.MouseEvent, cifra: Cifra) {
    e.preventDefault();
    e.stopPropagation();
    closeMenu();

    const url = cifra.slug
      ? `${window.location.origin}/${username}/${cifra.slug}`
      : `${window.location.origin}/app/${cifra.id}`;

    if (navigator.share) {
      await navigator.share({ title: cifra.title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copiado!");
  }

  const selectedList = selectedListId !== null ? lists.find(l => l.id === selectedListId) ?? null : null;
  const inList = selectedList !== null
    ? cifras.filter(c => selectedList.cifraIds.includes(c.id))
    : cifras;

  const byFilter =
    filter === "all"
      ? inList
      : inList.filter((c) => (filter === "public" ? c.isPublic : !c.isPublic));

  const needle = search.trim().toLowerCase();
  const filteredCifras = needle
    ? byFilter.filter(
        (c) =>
          c.title.toLowerCase().includes(needle) ||
          (c.artist ?? "").toLowerCase().includes(needle),
      )
    : byFilter;

  return (
    <div className="px-5 pt-2">
      {menuOpenId && (
        <div
          className="fixed inset-0 z-40"
          onClick={closeMenu}
        />
      )}

      {addToListaCifraId && (
        <AddToListaSheet
          cifraId={addToListaCifraId}
          onClose={() => setAddToListaCifraId(null)}
        />
      )}

      <div className="mb-5">
        <h1 className="text-2xl font-bold text-white">Minhas Cifras</h1>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => handleFilterChange("all")}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-200 active:scale-95 touch-manipulation"
          style={{
            backgroundColor: filter === "all" ? "#2DDBFE" : "#2A2A2A",
            color: filter === "all" ? "#1F1F1F" : "#585757",
          }}
        >
          Todos
        </button>
        <button
          onClick={() => handleFilterChange("private")}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-200 active:scale-95 touch-manipulation"
          style={{
            backgroundColor: filter === "private" ? "#2DDBFE" : "#2A2A2A",
            color: filter === "private" ? "#1F1F1F" : "#585757",
          }}
        >
          <FaLock size={13} />
          Privadas
        </button>
        <button
          onClick={() => handleFilterChange("public")}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-200 active:scale-95 touch-manipulation"
          style={{
            backgroundColor: filter === "public" ? "#2DDBFE" : "#2A2A2A",
            color: filter === "public" ? "#1F1F1F" : "#585757",
          }}
        >
          <FiGlobe size={13} />
          Públicas
        </button>
      </div>

      {lists.length > 0 && (
        <div className="flex gap-2 mb-4 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {lists.map(lista => (
            <button
              key={lista.id}
              onClick={() => handleListFilterChange(lista.id)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-200 active:scale-95 touch-manipulation whitespace-nowrap shrink-0"
              style={{
                backgroundColor: selectedListId === lista.id ? "#2DDBFE" : "#2A2A2A",
                color: selectedListId === lista.id ? "#1F1F1F" : "#585757",
              }}
            >
              <HiFolder size={13} />
              {lista.name}
            </button>
          ))}
        </div>
      )}

      <div
        className="flex items-center gap-2 px-4 py-2.5 rounded-2xl mb-6"
        style={{ backgroundColor: "#2A2A2A" }}
      >
        <FiSearch size={15} style={{ color: "#585757", flexShrink: 0 }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título ou artista…"
          className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#585757]"
        />
      </div>

      {filteredCifras.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-sm font-bold mb-2" style={{ color: "#585757" }}>
            {needle
              ? "Nenhum resultado"
              : filter === "all"
                ? "Nenhuma cifra ainda"
                : `Nenhuma cifra ${filter === "public" ? "pública" : "privada"}`}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "#3a3a3a" }}>
            {needle
              ? `Nenhuma cifra encontrada para "${search.trim()}".`
              : filter === "public"
                ? "Torne uma cifra pública para ela aparecer aqui."
                : filter === "private"
                  ? "Escreva sua primeira música e ela aparece aqui."
                  : "Crie sua primeira cifra e ela aparece aqui."}
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs mb-3" style={{ color: "#585757" }}>
            Mais Recentes
          </p>

          <div className="space-y-3">
            {filteredCifras.map((cifra) => {
              const isConfirming = confirmingId === cifra.id;
              const isMenuOpen = menuOpenId === cifra.id;

              if (isConfirming) {
                return (
                  <div
                    key={cifra.id}
                    className="flex items-center justify-between px-4 py-4 rounded-2xl"
                    style={{
                      backgroundColor: "#2A2A2A",
                      border: "1px solid rgba(224,108,117,0.3)",
                    }}
                  >
                    <div className="min-w-0">
                      <p
                        className="text-xs mb-0.5"
                        style={{ color: "#585757" }}
                      >
                        Excluir cifra?
                      </p>
                      <p className="text-sm font-bold text-white truncate">
                        {cifra.title || "Sem título"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-4 shrink-0">
                      <button
                        onClick={(e) => handleDelete(e, cifra.id)}
                        className="px-4 py-2 rounded-full text-white text-xs font-bold active:scale-95 touch-manipulation"
                        style={{ backgroundColor: "#c0392b" }}
                      >
                        Excluir
                      </button>
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 rounded-full text-xs font-bold active:scale-95 touch-manipulation"
                        style={{ backgroundColor: "#333", color: "#585757" }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                );
              }

              const cifraHref = cifra.slug
                ? `/${username}/${cifra.slug}`
                : `/app/${cifra.id}`;

              return (
                <div key={cifra.id} className="relative">
                  <Link
                    href={cifraHref}
                    className="block px-6 py-4 rounded-3xl active:scale-[0.99] transition-transform"
                    style={{ backgroundColor: "#2DDBFE" }}
                  >
                    <div className="flex items-center gap-2 pr-8 mb-1">
                      {cifra.isPublic ? (
                        <FiGlobe size={14} className="shrink-0" style={{ color: "#111111", opacity: 0.5 }} />
                      ) : (
                        <FaLock size={12} className="shrink-0" style={{ color: "#111111", opacity: 0.5 }} />
                      )}
                      <p
                        className="text-lg font-bold leading-snug"
                        style={{ color: "#111111" }}
                      >
                        {cifra.title || "Sem título"}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      {cifra.artist && (
                        <span className="flex items-center gap-1.5">
                          <div className="p-1 bg-black/5 rounded-lg">
                            <PiMicrophoneStageFill
                              size={12}
                              style={{ color: "#333333" }}
                            />
                          </div>

                          <span
                            className="text-sm font-medium"
                            style={{ color: "#333333" }}
                          >
                            {cifra.artist}
                          </span>
                        </span>
                      )}
                      {cifra.key && (
                        <span className="flex items-center gap-1.5">
                          <div className="p-1 bg-black/5 rounded-lg">
                            <IoMdMusicalNote
                              size={12}
                              style={{ color: "#333333" }}
                            />
                          </div>

                          <span
                            className="text-sm font-medium"
                            style={{ color: "#333333" }}
                          >
                            {cifra.key}
                          </span>
                        </span>
                      )}
                    </div>
                  </Link>

                  <button
                    onClick={(e) => handleMenuToggle(e, cifra.id)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full z-20 active:scale-95 touch-manipulation"
                    style={{ color: "#222222" }}
                    aria-label="Opções da cifra"
                  >
                    <FiMoreVertical size={22} />
                  </button>

                  {isMenuOpen && menuPosition && (
                    <div
                      className="fixed z-50 rounded-2xl shadow-2xl overflow-hidden min-w-[168px]"
                      style={{
                        backgroundColor: "#2A2A2A",
                        border: "1px solid rgba(255,255,255,0.07)",
                        right: menuPosition.right,
                        ...(menuPosition.openUpward
                          ? { bottom: menuPosition.bottom }
                          : { top: menuPosition.top }),
                      }}
                    >
                      <Link
                        href={`/app/${cifra.id}/edit`}
                        onClick={closeMenu}
                        className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors"
                        style={{ color: "#E1E1E1" }}
                      >
                        <FiEdit2 size={14} />
                        Editar
                      </Link>
                      <button
                        onClick={(e) => handleTogglePublic(e, cifra.id)}
                        className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors"
                        style={{ color: "#E1E1E1" }}
                      >
                        {cifra.isPublic ? (
                          <FaLock size={14} />
                        ) : (
                          <FiGlobe size={14} />
                        )}
                        {cifra.isPublic ? "Tornar privado" : "Tornar público"}
                      </button>
                      {cifra.isPublic && (
                        <button
                          onClick={(e) => handleShare(e, cifra)}
                          className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors"
                          style={{ color: "#E1E1E1" }}
                        >
                          <FiShare2 size={14} />
                          Compartilhar
                        </button>
                      )}
                      <button
                        onClick={(e) => handleAddToLista(e, cifra.id)}
                        className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors"
                        style={{ color: "#E1E1E1" }}
                      >
                        <HiFolder size={14} />
                        Adicionar a lista
                      </button>
                      <button
                        onClick={(e) => handleExportPDF(e, cifra)}
                        disabled={exportingId === cifra.id}
                        className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors disabled:opacity-50"
                        style={{ color: "#E1E1E1" }}
                      >
                        <FiDownload size={14} />
                        {exportingId === cifra.id ? "Gerando PDF…" : "Exportar PDF"}
                      </button>
                      <button
                        onClick={(e) => handleConfirmDelete(e, cifra.id)}
                        className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors"
                        style={{ color: "#e74c3c" }}
                      >
                        <FiTrash2 size={14} />
                        Excluir
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {showExportModal && (
        <ExportListModal
          cifras={cifras}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
}
