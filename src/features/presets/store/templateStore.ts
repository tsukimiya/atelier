import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PromptTemplate } from '../data/promptTemplates'

interface TemplateState {
  customTemplates: PromptTemplate[]
  addTemplate: (template: Omit<PromptTemplate, 'id'>) => void
  updateTemplate: (id: string, updates: Partial<Omit<PromptTemplate, 'id'>>) => void
  deleteTemplate: (id: string) => void
}

export const useTemplateStore = create<TemplateState>()(
  persist(
    (set) => ({
      customTemplates: [],
      addTemplate: (template) =>
        set((s) => ({
          customTemplates: [
            ...s.customTemplates,
            { ...template, id: `custom-${crypto.randomUUID()}` },
          ],
        })),
      updateTemplate: (id, updates) =>
        set((s) => ({
          customTemplates: s.customTemplates.map((t) =>
            t.id === id ? { ...t, ...updates } : t,
          ),
        })),
      deleteTemplate: (id) =>
        set((s) => ({
          customTemplates: s.customTemplates.filter((t) => t.id !== id),
        })),
    }),
    { name: 'atelier-custom-templates' },
  ),
)
