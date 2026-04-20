import { useState, useEffect, useRef } from 'react'
import { Search, ArrowRight, Zap } from 'lucide-react'
import type { Prompt, Category } from '../types'

interface Props {
  prompts: Prompt[]
  categories: Category[]
  onSelect: (prompt: Prompt) => void
  onUse: (prompt: Prompt) => void
  onClose: () => void
}

export function SearchOverlay({ prompts, categories, onSelect, onUse, onClose }: Props) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const results = query
    ? prompts.filter(p => {
        const q = query.toLowerCase()
        return (
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
        )
      }).slice(0, 8)
    : prompts.slice(0, 8)

  useEffect(() => { setActiveIndex(0) }, [query])

  const getCat = (id: string) => categories.find(c => c.id === id)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, results.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter') {
        e.preventDefault()
        if (results[activeIndex]) {
          if (e.metaKey || e.ctrlKey) onUse(results[activeIndex])
          else onSelect(results[activeIndex])
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [results, activeIndex, onClose, onSelect, onUse])

  useEffect(() => {
    const item = listRef.current?.children[activeIndex] as HTMLElement
    item?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-lg bg-[#16161d] border border-[#2e2e3d] rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1e1e28]">
          <Search size={16} className="text-[#6b6b85] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="プロンプトを検索..."
            className="flex-1 bg-transparent text-[#e2e2f0] text-sm placeholder-[#6b6b85] outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-[11px] text-[#6b6b85] hover:text-[#e2e2f0] transition-colors">
              クリア
            </button>
          )}
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-80 overflow-y-auto py-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[#6b6b85]">
              「{query}」に一致するプロンプトが見つかりません
            </div>
          ) : (
            results.map((p, i) => {
              const cat = getCat(p.category)
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                    i === activeIndex ? 'bg-[#1e1e28]' : 'hover:bg-[#1e1e28]'
                  }`}
                  onClick={() => onSelect(p)}
                  onMouseEnter={() => setActiveIndex(i)}
                >
                  <div className="w-8 h-8 rounded-lg bg-[#0f0f13] flex items-center justify-center flex-shrink-0 text-sm">
                    {cat?.icon ?? '📝'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-[#e2e2f0] truncate font-medium">
                      {p.title || '無題'}
                    </div>
                    <div className="text-xs text-[#6b6b85] truncate">
                      {p.content.slice(0, 60)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={e => { e.stopPropagation(); onUse(p) }}
                      className="p-1 text-[#6b6b85] hover:text-[#a695ff] transition-colors"
                      title="変数展開して使う"
                    >
                      <Zap size={13} />
                    </button>
                    <ArrowRight size={13} className="text-[#6b6b85]" />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-[#1e1e28]">
          <span className="text-[11px] text-[#6b6b85]"><kbd className="kbd">↑↓</kbd> 移動</span>
          <span className="text-[11px] text-[#6b6b85]"><kbd className="kbd">↩</kbd> 編集</span>
          <span className="text-[11px] text-[#6b6b85]"><kbd className="kbd">⌘↩</kbd> 使う</span>
          <span className="text-[11px] text-[#6b6b85]"><kbd className="kbd">Esc</kbd> 閉じる</span>
        </div>
      </div>
    </div>
  )
}
