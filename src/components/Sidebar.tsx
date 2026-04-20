import { Star, Hash, Plus, Sparkles } from 'lucide-react'
import type { Category } from '../types'

interface Props {
  categories: Category[]
  prompts: { category: string; isFavorite: boolean }[]
  selectedCategory: string | null
  onSelect: (id: string | null) => void
  onNewPrompt: () => void
}

export function Sidebar({ categories, prompts, selectedCategory, onSelect, onNewPrompt }: Props) {
  const favCount = prompts.filter(p => p.isFavorite).length
  const totalCount = prompts.length

  const countFor = (catId: string) => prompts.filter(p => p.category === catId).length

  return (
    <aside className="w-56 flex-shrink-0 flex flex-col bg-[#0f0f13] border-r border-[#1e1e28]">
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7c6aff] to-[#ec4899] flex items-center justify-center">
          <Sparkles size={14} className="text-white" />
        </div>
        <span className="font-semibold text-[#e2e2f0] tracking-tight">Prompter</span>
      </div>

      {/* New Prompt */}
      <div className="px-3 mb-4">
        <button
          onClick={onNewPrompt}
          className="w-full flex items-center gap-2 px-3 py-2.5 bg-[#7c6aff] hover:bg-[#6a58ee] text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={15} />
          新しいプロンプト
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5">
        <NavItem
          label="すべて"
          count={totalCount}
          icon={<Hash size={14} />}
          active={selectedCategory === null}
          onClick={() => onSelect(null)}
        />
        <NavItem
          label="お気に入り"
          count={favCount}
          icon={<Star size={14} />}
          active={selectedCategory === '__favorites__'}
          onClick={() => onSelect('__favorites__')}
        />

        <div className="pt-4 pb-1 px-2">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#6b6b85]">
            カテゴリ
          </span>
        </div>

        {categories.map(cat => (
          <NavItem
            key={cat.id}
            label={cat.name}
            count={countFor(cat.id)}
            icon={<span className="text-sm leading-none">{cat.icon}</span>}
            active={selectedCategory === cat.id}
            onClick={() => onSelect(cat.id)}
            color={cat.color}
          />
        ))}
      </nav>

      {/* Footer hint */}
      <div className="px-4 py-3 border-t border-[#1e1e28]">
        <p className="text-[11px] text-[#6b6b85]">
          <kbd className="kbd">⌘K</kbd> クイック検索
        </p>
      </div>
    </aside>
  )
}

function NavItem({
  label,
  count,
  icon,
  active,
  onClick,
  color,
}: {
  label: string
  count: number
  icon: React.ReactNode
  active: boolean
  onClick: () => void
  color?: string
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors text-left ${
        active
          ? 'bg-[#1e1e28] text-[#e2e2f0]'
          : 'text-[#6b6b85] hover:text-[#e2e2f0] hover:bg-[#16161d]'
      }`}
    >
      <span style={color && active ? { color } : {}}>{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {count > 0 && (
        <span className="text-[11px] text-[#6b6b85] tabular-nums">{count}</span>
      )}
    </button>
  )
}
