import { useState } from 'react'
import { Star, Copy, Pencil, Trash2, Check, Zap } from 'lucide-react'
import type { Prompt, Category } from '../types'

interface Props {
  prompt: Prompt
  category?: Category
  onEdit: () => void
  onDelete: () => void
  onToggleFavorite: () => void
  onUse: () => void
  viewMode: 'grid' | 'list'
}

export function PromptCard({
  prompt,
  category,
  onEdit,
  onDelete,
  onToggleFavorite,
  onUse,
  viewMode,
}: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await navigator.clipboard.writeText(prompt.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const preview = prompt.content.replace(/\{\{[^}]+\}\}/g, m => `[${m.slice(2, -2)}]`).slice(0, 120)
  const hasVariables = prompt.variables.length > 0

  if (viewMode === 'list') {
    return (
      <div
        className="flex items-center gap-4 px-4 py-3 bg-[#16161d] border border-[#2e2e3d] rounded-xl hover:border-[#3e3e50] transition-colors group cursor-pointer"
        onClick={onEdit}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-medium text-[#e2e2f0] text-sm truncate">{prompt.title || '無題'}</span>
            {hasVariables && (
              <span className="flex-shrink-0 text-[10px] px-1.5 py-0.5 bg-[#7c6aff]/15 text-[#a695ff] rounded-md font-medium">
                変数 {prompt.variables.length}
              </span>
            )}
          </div>
          <p className="text-xs text-[#6b6b85] truncate">{preview}</p>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <IconBtn onClick={onToggleFavorite} active={prompt.isFavorite} title="お気に入り">
            <Star size={14} fill={prompt.isFavorite ? 'currentColor' : 'none'} />
          </IconBtn>
          <IconBtn onClick={e => { e.stopPropagation(); onUse() }} title="変数展開して使う">
            <Zap size={14} />
          </IconBtn>
          <IconBtn onClick={handleCopy} title="コピー">
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          </IconBtn>
          <IconBtn onClick={e => { e.stopPropagation(); onDelete() }} title="削除" danger>
            <Trash2 size={14} />
          </IconBtn>
        </div>

        <div className="flex-shrink-0 text-[11px] text-[#6b6b85] tabular-nums">
          {prompt.usageCount > 0 && `${prompt.usageCount}回`}
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex flex-col bg-[#16161d] border border-[#2e2e3d] rounded-xl hover:border-[#3e3e50] transition-colors group cursor-pointer overflow-hidden"
      onClick={onEdit}
    >
      {/* Card header */}
      <div className="flex items-start justify-between px-4 pt-4 pb-2 gap-2">
        <div className="flex-1 min-w-0">
          {category && (
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="text-xs">{category.icon}</span>
              <span className="text-[11px] text-[#6b6b85]">{category.name}</span>
            </div>
          )}
          <h3 className="font-medium text-[#e2e2f0] text-sm leading-tight truncate">
            {prompt.title || '無題'}
          </h3>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onToggleFavorite() }}
          className={`flex-shrink-0 p-1 rounded transition-colors ${
            prompt.isFavorite
              ? 'text-amber-400'
              : 'text-[#2e2e3d] hover:text-[#6b6b85]'
          }`}
        >
          <Star size={14} fill={prompt.isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Content preview */}
      <div className="px-4 pb-3 flex-1">
        <p className="text-xs text-[#6b6b85] leading-relaxed line-clamp-3">{preview}</p>
      </div>

      {/* Tags */}
      {prompt.tags.length > 0 && (
        <div className="px-4 pb-3 flex flex-wrap gap-1">
          {prompt.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-[10px] px-2 py-0.5 bg-[#1e1e28] text-[#6b6b85] rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#1e1e28]">
        <div className="flex items-center gap-2">
          {hasVariables && (
            <span className="text-[10px] px-1.5 py-0.5 bg-[#7c6aff]/15 text-[#a695ff] rounded-md font-medium">
              変数 {prompt.variables.length}
            </span>
          )}
          {prompt.usageCount > 0 && (
            <span className="text-[11px] text-[#6b6b85]">{prompt.usageCount}回使用</span>
          )}
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <IconBtn onClick={e => { e.stopPropagation(); onUse() }} title="変数展開して使う">
            <Zap size={13} />
          </IconBtn>
          <IconBtn onClick={handleCopy} title="コピー">
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          </IconBtn>
          <IconBtn onClick={e => { e.stopPropagation(); onEdit() }} title="編集">
            <Pencil size={13} />
          </IconBtn>
          <IconBtn onClick={e => { e.stopPropagation(); onDelete() }} title="削除" danger>
            <Trash2 size={13} />
          </IconBtn>
        </div>
      </div>
    </div>
  )
}

function IconBtn({
  children,
  onClick,
  title,
  active,
  danger,
}: {
  children: React.ReactNode
  onClick: (e: React.MouseEvent) => void
  title?: string
  active?: boolean
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        danger
          ? 'text-[#6b6b85] hover:text-red-400 hover:bg-red-400/10'
          : active
          ? 'text-amber-400'
          : 'text-[#6b6b85] hover:text-[#e2e2f0] hover:bg-[#2e2e3d]'
      }`}
    >
      {children}
    </button>
  )
}
