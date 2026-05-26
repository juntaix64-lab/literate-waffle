import { Search, LayoutGrid, List, ChevronDown, Gamepad2 } from 'lucide-react'
import type { AppState } from '../types'

interface Props {
  searchQuery: string
  sortBy: AppState['sortBy']
  viewMode: AppState['viewMode']
  count: number
  onSearch: (q: string) => void
  onSortChange: (s: AppState['sortBy']) => void
  onViewChange: (v: AppState['viewMode']) => void
  onSearchFocus: () => void
  onHockey?: () => void
}

const SORT_OPTIONS: { value: AppState['sortBy']; label: string }[] = [
  { value: 'updatedAt', label: '更新日時' },
  { value: 'createdAt', label: '作成日時' },
  { value: 'usageCount', label: '使用回数' },
  { value: 'title', label: 'タイトル' },
]

export function Toolbar({
  searchQuery,
  sortBy,
  viewMode,
  count,
  onSearch,
  onSortChange,
  onViewChange,
  onSearchFocus,
  onHockey,
}: Props) {
  return (
    <div className="flex items-center gap-3 px-6 py-3.5 border-b border-[#1e1e28]">
      {/* Search bar */}
      <div
        className="flex-1 flex items-center gap-2.5 px-3.5 py-2 bg-[#1e1e28] hover:bg-[#262633] border border-[#2e2e3d] rounded-xl cursor-text transition-colors"
        onClick={onSearchFocus}
      >
        <Search size={14} className="text-[#6b6b85] flex-shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => onSearch(e.target.value)}
          placeholder="検索... (⌘K でクイック検索)"
          className="flex-1 bg-transparent text-sm text-[#e2e2f0] placeholder-[#6b6b85] outline-none"
        />
        {!searchQuery && <kbd className="kbd">⌘K</kbd>}
      </div>

      {/* Count */}
      <span className="text-sm text-[#6b6b85] tabular-nums whitespace-nowrap">{count} 件</span>

      {/* Sort */}
      <div className="relative flex items-center">
        <select
          value={sortBy}
          onChange={e => onSortChange(e.target.value as AppState['sortBy'])}
          className="appearance-none pl-3 pr-7 py-2 bg-[#1e1e28] hover:bg-[#262633] border border-[#2e2e3d] text-[#6b6b85] text-xs rounded-xl outline-none cursor-pointer transition-colors"
        >
          {SORT_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={12} className="absolute right-2 text-[#6b6b85] pointer-events-none" />
      </div>

      {/* View toggle */}
      <div className="flex items-center bg-[#1e1e28] border border-[#2e2e3d] rounded-xl overflow-hidden">
        <button
          onClick={() => onViewChange('grid')}
          className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-[#2e2e3d] text-[#e2e2f0]' : 'text-[#6b6b85] hover:text-[#e2e2f0]'}`}
          title="グリッド表示"
        >
          <LayoutGrid size={14} />
        </button>
        <button
          onClick={() => onViewChange('list')}
          className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-[#2e2e3d] text-[#e2e2f0]' : 'text-[#6b6b85] hover:text-[#e2e2f0]'}`}
          title="リスト表示"
        >
          <List size={14} />
        </button>
      </div>

      {/* Air Hockey */}
      {onHockey && (
        <button
          onClick={onHockey}
          className="p-2 rounded-xl bg-[#1e1e28] border border-[#2e2e3d] text-[#6b6b85] hover:text-[#7c6aff] hover:border-[#7c6aff]/40 transition-colors"
          title="エアホッケー"
        >
          <Gamepad2 size={14} />
        </button>
      )}
    </div>
  )
}
