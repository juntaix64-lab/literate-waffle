import { useState, useEffect, useRef } from 'react'
import { X, Plus, Trash2, Tag } from 'lucide-react'
import type { Prompt, Category, Variable } from '../types'

interface Props {
  prompt: Prompt | null
  categories: Category[]
  onSave: (data: Partial<Prompt>) => void
  onClose: () => void
}

export function PromptEditor({ prompt, categories, onSave, onClose }: Props) {
  const [title, setTitle] = useState(prompt?.title ?? '')
  const [content, setContent] = useState(prompt?.content ?? '')
  const [category, setCategory] = useState(prompt?.category ?? '')
  const [tags, setTags] = useState<string[]>(prompt?.tags ?? [])
  const [tagInput, setTagInput] = useState('')
  const [variables, setVariables] = useState<Variable[]>(prompt?.variables ?? [])

  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  // Auto-detect {{variables}} in content
  useEffect(() => {
    const matches = [...content.matchAll(/\{\{([^}]+)\}\}/g)]
    const names = [...new Set(matches.map(m => m[1].trim()))]
    setVariables(prev => {
      const existing = new Map(prev.map(v => [v.name, v]))
      return names.map(name => existing.get(name) ?? { name, defaultValue: '', description: '' })
    })
  }, [content])

  const handleSave = () => {
    onSave({ title, content, category, tags, variables })
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) setTags([...tags, t])
    setTagInput('')
  }

  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag))

  const updateVariable = (index: number, field: keyof Variable, value: string) => {
    setVariables(prev => prev.map((v, i) => i === index ? { ...v, [field]: value } : v))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#16161d] border border-[#2e2e3d] rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e28]">
          <h2 className="font-semibold text-[#e2e2f0]">
            {prompt?.id ? 'プロンプトを編集' : '新しいプロンプト'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-[#6b6b85] hover:text-[#e2e2f0] hover:bg-[#2e2e3d] rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title */}
          <div>
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="プロンプトのタイトル"
              className="w-full px-0 py-1 bg-transparent border-0 border-b-2 border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-lg font-medium placeholder-[#3e3e50] outline-none transition-colors"
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-medium text-[#6b6b85] mb-2 uppercase tracking-wide">
              プロンプト本文
            </label>
            <div className="relative">
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={'変数は {{変数名}} の形式で記述できます\n例: 「{{言語}}でコードを書いてください」'}
                rows={8}
                className="w-full px-4 py-3 bg-[#0f0f13] border border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-sm font-mono placeholder-[#3e3e50] rounded-xl outline-none transition-colors resize-none leading-relaxed"
              />
              <div className="absolute bottom-2 right-3 text-[10px] text-[#6b6b85]">
                {content.length} 文字
              </div>
            </div>
          </div>

          {/* Variables */}
          {variables.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#6b6b85] mb-2 uppercase tracking-wide flex items-center gap-1.5">
                検出された変数
                <span className="px-1.5 py-0.5 bg-[#7c6aff]/15 text-[#a695ff] rounded text-[10px]">
                  {variables.length}
                </span>
              </label>
              <div className="space-y-2">
                {variables.map((v, i) => (
                  <div key={v.name} className="flex items-center gap-3 p-3 bg-[#0f0f13] rounded-xl border border-[#2e2e3d]">
                    <div className="text-sm font-mono text-[#a695ff] w-28 flex-shrink-0 truncate">
                      {`{{${v.name}}}`}
                    </div>
                    <input
                      type="text"
                      value={v.defaultValue}
                      onChange={e => updateVariable(i, 'defaultValue', e.target.value)}
                      placeholder="デフォルト値"
                      className="flex-1 px-3 py-1.5 bg-[#1e1e28] border border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-xs rounded-lg outline-none transition-colors"
                    />
                    <input
                      type="text"
                      value={v.description}
                      onChange={e => updateVariable(i, 'description', e.target.value)}
                      placeholder="説明（任意）"
                      className="flex-1 px-3 py-1.5 bg-[#1e1e28] border border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-xs rounded-lg outline-none transition-colors"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category & Tags row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6b6b85] mb-2 uppercase tracking-wide">
                カテゴリ
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#0f0f13] border border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-sm rounded-xl outline-none transition-colors appearance-none cursor-pointer"
              >
                <option value="">カテゴリなし</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6b6b85] mb-2 uppercase tracking-wide flex items-center gap-1">
                <Tag size={10} />
                タグ
              </label>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                  placeholder="タグを追加..."
                  className="flex-1 px-3 py-2 bg-[#0f0f13] border border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-sm rounded-xl outline-none transition-colors"
                />
                <button onClick={addTag} className="px-3 py-2 bg-[#1e1e28] hover:bg-[#2e2e3d] border border-[#2e2e3d] text-[#6b6b85] hover:text-[#e2e2f0] rounded-xl transition-colors">
                  <Plus size={14} />
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-[11px] px-2 py-1 bg-[#1e1e28] text-[#6b6b85] rounded-full">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="hover:text-red-400 transition-colors">
                        <Trash2 size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#1e1e28]">
          <p className="text-xs text-[#6b6b85]">
            <kbd className="kbd">Enter</kbd> で保存　<kbd className="kbd">Esc</kbd> でキャンセル
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-ghost">キャンセル</button>
            <button onClick={handleSave} className="btn-primary">保存</button>
          </div>
        </div>
      </div>
    </div>
  )
}
