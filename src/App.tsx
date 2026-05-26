import { useState, useCallback, useEffect } from 'react'
import { useStore } from './store/useStore'
import { Sidebar } from './components/Sidebar'
import { Toolbar } from './components/Toolbar'
import { PromptCard } from './components/PromptCard'
import { PromptEditor } from './components/PromptEditor'
import { UsePromptModal } from './components/UsePromptModal'
import { SearchOverlay } from './components/SearchOverlay'
import { AirHockey } from './components/AirHockey'
import type { Prompt } from './types'
import { Plus, Sparkles } from 'lucide-react'

type Modal =
  | { type: 'editor'; prompt: Prompt | null }
  | { type: 'use'; prompt: Prompt }
  | { type: 'search' }
  | { type: 'hockey' }
  | null

export default function App() {
  const store = useStore()
  const [modal, setModal] = useState<Modal>(null)

  const openEditor = useCallback((prompt: Prompt | null) => {
    setModal({ type: 'editor', prompt })
  }, [])

  const openUse = useCallback((prompt: Prompt) => {
    setModal({ type: 'use', prompt })
  }, [])

  const closeModal = useCallback(() => setModal(null), [])

  const handleSavePrompt = useCallback((data: Partial<Prompt>) => {
    if (modal?.type !== 'editor') return
    if (modal.prompt?.id) {
      store.updatePrompt(modal.prompt.id, data)
    } else {
      store.createPrompt(data)
    }
    closeModal()
  }, [modal, store, closeModal])

  const handleDeletePrompt = useCallback((id: string) => {
    if (confirm('このプロンプトを削除しますか？')) {
      store.deletePrompt(id)
    }
  }, [store])

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (modal) return
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setModal({ type: 'search' })
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        openEditor(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modal, openEditor])

  // Editor keyboard shortcuts
  useEffect(() => {
    if (modal?.type !== 'editor') return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modal, closeModal])

  const { filteredPrompts, categories } = store

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f0f13]">
      <Sidebar
        categories={categories}
        prompts={store.prompts}
        selectedCategory={store.selectedCategory}
        onSelect={store.setSelectedCategory}
        onNewPrompt={() => openEditor(null)}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Toolbar
          searchQuery={store.searchQuery}
          sortBy={store.sortBy}
          viewMode={store.viewMode}
          count={filteredPrompts.length}
          onSearch={store.setSearchQuery}
          onSortChange={store.setSortBy}
          onViewChange={store.setViewMode}
          onSearchFocus={() => setModal({ type: 'search' })}
          onHockey={() => setModal({ type: 'hockey' })}
        />

        <div className="flex-1 overflow-y-auto p-6">
          {filteredPrompts.length === 0 ? (
            <EmptyState
              hasQuery={!!store.searchQuery}
              onNew={() => openEditor(null)}
            />
          ) : store.viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredPrompts.map(p => (
                <PromptCard
                  key={p.id}
                  prompt={p}
                  category={categories.find(c => c.id === p.category)}
                  viewMode="grid"
                  onEdit={() => openEditor(p)}
                  onDelete={() => handleDeletePrompt(p.id)}
                  onToggleFavorite={() => store.toggleFavorite(p.id)}
                  onUse={() => openUse(p)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2 max-w-4xl mx-auto">
              {filteredPrompts.map(p => (
                <PromptCard
                  key={p.id}
                  prompt={p}
                  category={categories.find(c => c.id === p.category)}
                  viewMode="list"
                  onEdit={() => openEditor(p)}
                  onDelete={() => handleDeletePrompt(p.id)}
                  onToggleFavorite={() => store.toggleFavorite(p.id)}
                  onUse={() => openUse(p)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {modal?.type === 'editor' && (
        <PromptEditor
          prompt={modal.prompt}
          categories={categories}
          onSave={handleSavePrompt}
          onClose={closeModal}
        />
      )}

      {modal?.type === 'use' && (
        <UsePromptModal
          prompt={modal.prompt}
          onClose={closeModal}
          onUsed={() => store.incrementUsage(modal.prompt.id)}
        />
      )}

      {modal?.type === 'search' && (
        <SearchOverlay
          prompts={store.prompts}
          categories={categories}
          onSelect={p => { closeModal(); openEditor(p) }}
          onUse={p => { closeModal(); openUse(p) }}
          onClose={closeModal}
        />
      )}

      {modal?.type === 'hockey' && (
        <AirHockey onClose={closeModal} />
      )}
    </div>
  )
}

function EmptyState({ hasQuery, onNew }: { hasQuery: boolean; onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7c6aff]/20 to-[#ec4899]/20 border border-[#2e2e3d] flex items-center justify-center mb-4">
        <Sparkles size={28} className="text-[#7c6aff]" />
      </div>
      {hasQuery ? (
        <>
          <h3 className="text-[#e2e2f0] font-medium mb-1">見つかりません</h3>
          <p className="text-sm text-[#6b6b85]">検索条件を変えてみてください</p>
        </>
      ) : (
        <>
          <h3 className="text-[#e2e2f0] font-medium mb-1">プロンプトがありません</h3>
          <p className="text-sm text-[#6b6b85] mb-6">最初のプロンプトを作ってみましょう</p>
          <button onClick={onNew} className="btn-primary">
            <Plus size={15} />
            新しいプロンプト
          </button>
        </>
      )}
    </div>
  )
}
