/**
 * EditableFilterGroup — grupo de pills de filtro (categoría/marca) con
 * alta, edición y borrado inline para admin. Sin estados "hover": los
 * botones de editar quedan siempre visibles porque en mobile no hay hover.
 */

"use client";

import { useState } from "react";
import { Plus, Pencil, Check, X, Trash2 } from "lucide-react";

interface NamedItem {
  id: number;
  name: string;
  hasDiscount?: boolean;
}

interface EditableFilterGroupProps {
  label: string;
  allLabel: string;
  items: NamedItem[];
  selectedId?: number;
  onSelect: (id?: number) => void;
  isAdmin: boolean;
  addPlaceholder: string;
  onCreate: (name: string) => Promise<void>;
  onUpdate: (id: number, name: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function EditableFilterGroup({
  label,
  allLabel,
  items,
  selectedId,
  onSelect,
  isAdmin,
  addPlaceholder,
  onCreate,
  onUpdate,
  onDelete,
}: EditableFilterGroupProps) {
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleCreate() {
    if (!newName.trim()) return;
    setError(null);
    setIsSaving(true);
    try {
      await onCreate(newName.trim());
      setNewName("");
      setShowNew(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveEdit(id: number) {
    if (!editName.trim()) return;
    setError(null);
    setIsSaving(true);
    try {
      await onUpdate(id, editName.trim());
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete(id: number) {
    setError(null);
    setIsSaving(true);
    try {
      await onDelete(id);
      setConfirmingDeleteId(null);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar");
      setConfirmingDeleteId(null);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <p className="text-sm font-semibold text-ink-900 mb-2">{label}</p>
      {error && <p className="text-xs text-danger mb-2">{error}</p>}
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={() => onSelect(undefined)}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
            !selectedId
              ? "bg-forest-900 text-cream-50"
              : "bg-ink-200 text-ink-900 hover:bg-ink-300"
          }`}
        >
          {allLabel}
        </button>

        {items.map((item) =>
          editingId === item.id ? (
            <div
              key={item.id}
              className="flex items-center gap-1 bg-ink-100 rounded-full pl-3 pr-1 py-1"
            >
              {confirmingDeleteId === item.id ? (
                <>
                  <span className="text-xs font-semibold text-danger">¿Eliminar {item.name}?</span>
                  <button
                    disabled={isSaving}
                    onClick={() => handleConfirmDelete(item.id)}
                    className="p-1.5 rounded-full bg-danger text-white disabled:opacity-50"
                    aria-label="Confirmar eliminar"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => setConfirmingDeleteId(null)}
                    className="p-1.5 rounded-full bg-ink-200 text-ink-700"
                    aria-label="Cancelar"
                  >
                    <X size={14} />
                  </button>
                </>
              ) : (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="text-sm font-semibold bg-transparent border-b border-ink-400 focus:outline-none w-28"
                    autoFocus
                  />
                  <button
                    disabled={isSaving}
                    onClick={() => handleSaveEdit(item.id)}
                    className="p-1.5 rounded-full bg-forest-900 text-cream-50 disabled:opacity-50"
                    aria-label="Guardar"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => setConfirmingDeleteId(item.id)}
                    className="p-1.5 rounded-full bg-ink-200 text-danger"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="p-1.5 rounded-full bg-ink-200 text-ink-700"
                    aria-label="Cancelar"
                  >
                    <X size={14} />
                  </button>
                </>
              )}
            </div>
          ) : (
            <div key={item.id} className="flex items-center gap-1">
              <button
                onClick={() => onSelect(item.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-fast ${
                  selectedId === item.id
                    ? "bg-forest-900 text-cream-50"
                    : "bg-ink-200 text-ink-900 hover:bg-ink-300"
                }`}
              >
                {item.name}
                {item.hasDiscount && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-danger"
                    title="Tiene productos en oferta"
                  />
                )}
              </button>
              {isAdmin && (
                <button
                  onClick={() => {
                    setEditingId(item.id);
                    setEditName(item.name);
                    setConfirmingDeleteId(null);
                  }}
                  className="p-2 rounded-full bg-ink-100 text-ink-500 hover:bg-ink-200"
                  aria-label={`Editar ${item.name}`}
                  title="Editar"
                >
                  <Pencil size={12} />
                </button>
              )}
            </div>
          )
        )}

        {isAdmin && (
          <button
            onClick={() => setShowNew((v) => !v)}
            className="flex items-center gap-1 px-3 py-2 rounded-full text-sm font-semibold border border-dashed border-forest-700 text-forest-700 hover:bg-forest-50 transition-colors"
            title="Agregar (admin)"
          >
            <Plus size={14} /> Nueva
          </button>
        )}
      </div>

      {isAdmin && showNew && (
        <div className="flex gap-2 mt-2 max-w-sm">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={addPlaceholder}
            className="input-base flex-1"
          />
          <button
            disabled={isSaving}
            onClick={handleCreate}
            className="px-3 py-2 bg-forest-900 text-cream-50 rounded-md text-sm font-semibold hover:bg-forest-700 disabled:opacity-50"
          >
            Crear
          </button>
        </div>
      )}
    </div>
  );
}
