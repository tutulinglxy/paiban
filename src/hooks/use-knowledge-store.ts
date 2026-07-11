import { useCallback, useEffect, useState } from 'react';
import { MOCK_KNOWLEDGES, type IKnowledge } from '@/data/knowledge';

const STORAGE_KEY = '__global_police_knowledges';
const EVENT_NAME = 'police-knowledges-change';

type KnowledgeCategory = IKnowledge['category'];

const categoryOptionMap: Record<string, KnowledgeCategory> = {
  fraud: 'fraud',
  safety: 'safety',
  emergency: 'emergency',
  regulation: 'regulation',
};

function readStorage(): IKnowledge[] {
  if (typeof window === 'undefined') return MOCK_KNOWLEDGES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return MOCK_KNOWLEDGES;
    const parsed = JSON.parse(raw) as IKnowledge[];
    if (!Array.isArray(parsed)) return MOCK_KNOWLEDGES;
    return parsed;
  } catch {
    return MOCK_KNOWLEDGES;
  }
}

function writeStorage(list: IKnowledge[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {}
}

export function useKnowledgeStore() {
  const [knowledges, setKnowledges] = useState<IKnowledge[]>(() => readStorage());

  useEffect(() => {
    const sync = () => setKnowledges(readStorage());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const addKnowledge = useCallback(
    (input: {
      category: string;
      title: string;
      content: string;
      notes?: string;
      procedure?: string;
      procedureMode?: 'list' | 'text';
      procedureItems?: string[];
    }) => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const next: IKnowledge = {
        id: `k-${Date.now()}`,
        category: categoryOptionMap[input.category] ?? 'fraud',
        title: input.title.trim(),
        summary: input.content.slice(0, 48),
        content: input.content.trim(),
        notes: input.notes?.trim(),
        procedure: input.procedure?.trim(),
        procedureMode: input.procedureMode,
        procedureItems: input.procedureItems?.filter((item) => item.trim()),
        publishDate: date,
      };
      const list = readStorage();
      writeStorage([next, ...list]);
      return next;
    },
    [],
  );

  const updateKnowledge = useCallback(
    (
      id: string,
      input: {
        category: string;
        title: string;
        content: string;
        notes?: string;
        procedure?: string;
        procedureMode?: 'list' | 'text';
        procedureItems?: string[];
      },
    ) => {
      const list = readStorage();
      const idx = list.findIndex((k) => k.id === id);
      if (idx === -1) return null;
      const updated: IKnowledge = {
        ...list[idx],
        category: categoryOptionMap[input.category] ?? 'fraud',
        title: input.title.trim(),
        summary: input.content.slice(0, 48),
        content: input.content.trim(),
        notes: input.notes?.trim(),
        procedure: input.procedure?.trim(),
        procedureMode: input.procedureMode,
        procedureItems: input.procedureItems?.filter((item) => item.trim()),
      };
      list[idx] = updated;
      writeStorage(list);
      return updated;
    },
    [],
  );

  const deleteKnowledge = useCallback((id: string) => {
    const list = readStorage();
    writeStorage(list.filter((k) => k.id !== id));
  }, []);

  return { knowledges, addKnowledge, updateKnowledge, deleteKnowledge };
}
