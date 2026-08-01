"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiMoreVertical,
  FiTrash2,
  FiEdit2,
  FiGlobe,
  FiFeather,
} from "react-icons/fi";
import { FaLock } from "react-icons/fa6";

import { IoMdMusicalNote } from "react-icons/io";
import { PiMicrophoneStageFill } from "react-icons/pi";

type Filter = "private" | "public";

type Cifra = {
  id: string;
  title: string;
  artist: string | null;
  key: string | null;
  capo: number;
  isPublic: boolean;
  updatedAt: string;
};

type Props = {
  cifras: Cifra[];
  onDelete: (id: string) => void;
  onTogglePublic: (id: string) => void;
};

export function CifrasTab({ cifras, onDelete, onTogglePublic }: Props) {
  const [filter, setFilter] = useState<Filter>("private");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  function handleMenuToggle(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpenId((prev) => (prev === id ? null : id));
  }

  function handleConfirmDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpenId(null);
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
    setMenuOpenId(null);
    onTogglePublic(id);
  }

  const filteredCifras = cifras.filter((c) =>
    filter === "public" ? c.isPublic : !c.isPublic,
  );

  return (
    <div className="px-5 pt-2">
      {menuOpenId && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setMenuOpenId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-white">Minhas Cifras</h1>
        <button
          className="text-sm flex items-center gap-0.5"
          style={{ color: "#585757" }}
        >
          Ver todas <span className="text-base leading-none mt-px">›</span>
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter("private")}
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
          onClick={() => setFilter("public")}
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

      {filteredCifras.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-sm font-bold mb-2" style={{ color: "#585757" }}>
            Nenhuma cifra {filter === "public" ? "pública" : "privada"}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "#3a3a3a" }}>
            {filter === "public"
              ? "Torne uma cifra pública para ela aparecer aqui."
              : "Escreva sua primeira música e ela aparece aqui."}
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

              return (
                <div key={cifra.id} className="relative">
                  <Link
                    href={`/app/${cifra.id}`}
                    className="block px-6 py-4 rounded-3xl active:scale-[0.99] transition-transform"
                    style={{ backgroundColor: "#2DDBFE" }}
                  >
                    <p
                      className="text-lg font-bold pr-8 leading-snug mb-1"
                      style={{ color: "#111111" }}
                    >
                      {cifra.title || "Sem título"}
                    </p>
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

                  {isMenuOpen && (
                    <div
                      className="absolute right-2 top-full mt-2 z-20 rounded-2xl shadow-2xl overflow-hidden min-w-[168px]"
                      style={{
                        backgroundColor: "#2A2A2A",
                        border: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      <Link
                        href={`/app/${cifra.id}/edit`}
                        onClick={() => setMenuOpenId(null)}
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
    </div>
  );
}
