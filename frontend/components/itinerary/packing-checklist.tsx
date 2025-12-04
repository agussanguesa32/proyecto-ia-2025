"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Luggage, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface PackingChecklistProps {
  items: string[];
  itineraryId?: string; // Optional ID to namespace the localStorage
}

interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  isCustom: boolean;
}

export function PackingChecklist({ items, itineraryId = "default" }: PackingChecklistProps) {
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState("");
  const [showAddInput, setShowAddInput] = useState(false);

  const storageKey = `packing_checklist_${itineraryId}`;

  // Initialize checklist from props and localStorage
  useEffect(() => {
    const savedData = localStorage.getItem(storageKey);

    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setChecklistItems(parsed);
      } catch (error) {
        console.error("Error parsing saved checklist:", error);
        initializeFromProps();
      }
    } else {
      initializeFromProps();
    }
  }, [items, itineraryId]);

  const initializeFromProps = () => {
    const initialItems: ChecklistItem[] = items.map((item, index) => ({
      id: `item-${index}`,
      text: item,
      checked: false,
      isCustom: false,
    }));
    setChecklistItems(initialItems);
  };

  // Save to localStorage whenever checklist changes
  useEffect(() => {
    if (checklistItems.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(checklistItems));
    }
  }, [checklistItems, storageKey]);

  const toggleItem = (id: string) => {
    setChecklistItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const addCustomItem = () => {
    if (!newItemText.trim()) return;

    const newItem: ChecklistItem = {
      id: `custom-${Date.now()}`,
      text: newItemText.trim(),
      checked: false,
      isCustom: true,
    };

    setChecklistItems(prev => [...prev, newItem]);
    setNewItemText("");
    setShowAddInput(false);
  };

  const deleteCustomItem = (id: string) => {
    setChecklistItems(prev => prev.filter(item => item.id !== id));
  };

  const resetChecklist = () => {
    if (confirm("¿Desmarcar todos los items?")) {
      setChecklistItems(prev =>
        prev.map(item => ({ ...item, checked: false }))
      );
    }
  };

  const checkedCount = checklistItems.filter(item => item.checked).length;
  const totalCount = checklistItems.length;
  const progressPercent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Luggage className="h-5 w-5" />
            Qué Llevar
          </CardTitle>
          <div className="flex items-center gap-3">
            <div className="text-sm font-medium">
              <span className="text-primary text-lg">{checkedCount}</span>
              <span className="text-muted-foreground">/{totalCount}</span>
            </div>
            {checkedCount > 0 && (
              <button
                onClick={resetChecklist}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Reiniciar
              </button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{progressPercent}%</span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <ul className="space-y-2">
          {checklistItems.map((item) => (
            <li
              key={item.id}
              className={`flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors ${
                item.checked ? "opacity-60" : ""
              }`}
            >
              <button
                onClick={() => toggleItem(item.id)}
                className="flex-shrink-0 mt-0.5"
              >
                {item.checked ? (
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground hover:border-primary transition-colors" />
                )}
              </button>

              <span
                className={`flex-1 ${
                  item.checked ? "line-through text-muted-foreground" : ""
                }`}
              >
                {item.text}
              </span>

              {item.isCustom && (
                <button
                  onClick={() => deleteCustomItem(item.id)}
                  className="flex-shrink-0 text-muted-foreground hover:text-red-600 transition-colors"
                  title="Eliminar item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>

        {/* Add custom item */}
        <div className="mt-4 pt-4 border-t">
          {showAddInput ? (
            <div className="flex gap-2">
              <Input
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    addCustomItem();
                  } else if (e.key === "Escape") {
                    setShowAddInput(false);
                    setNewItemText("");
                  }
                }}
                placeholder="Agregar item personalizado..."
                autoFocus
                className="flex-1"
                maxLength={100}
              />
              <Button
                onClick={addCustomItem}
                size="sm"
                disabled={!newItemText.trim()}
              >
                Agregar
              </Button>
              <Button
                onClick={() => {
                  setShowAddInput(false);
                  setNewItemText("");
                }}
                size="sm"
                variant="ghost"
              >
                Cancelar
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddInput(true)}
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <Plus className="h-4 w-4" />
              Agregar item personalizado
            </button>
          )}
        </div>

        {/* Completion message */}
        {checkedCount === totalCount && totalCount > 0 && (
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-lg">
            <p className="text-sm text-green-800 dark:text-green-400 font-medium text-center">
              ✓ ¡Todo listo! Preparación completa
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
