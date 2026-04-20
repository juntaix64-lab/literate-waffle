import { useState, useEffect } from 'react'
import { X, Copy, Check, Zap } from 'lucide-react'
import type { Prompt } from '../types'

interface Props {
  prompt: Prompt
  onClose: () => void
  onUsed: () => void
}

export function UsePromptModal({ prompt, onClose, onUsed }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    prompt.variables.forEach(v => { init[v.name] = v.defaultValue })
    return init
  })
  const [copied, setCopied] = useState(false)

  const resolved = prompt.content.replace(/\{\{([^}]+)\}\}/g, (_, name) => {
    const trimmed = name.trim()
    return values[trimmed] || `[${trimmed}]`
  })

  const handleCopy = async () => {
    await navigator.clipboard.writeText(resolved)
    setCopied(true)
    onUsed()
    setTimeout(() => setCopied(false), 1500)
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleCopy()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [resolved])

  const allFilled = prompt.variables.every(v => values[v.name]?.trim())

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col bg-[#16161d] border border-[#2e2e3d] rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e28]">
          <div className="flex items-center gap-2">
            <Zap size={15} className="text-[#a695ff]" />
            <h2 className="font-semibold text-[#e2e2f0] text-sm">{prompt.title || '無題'}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#6b6b85] hover:text-[#e2e2f0] hover:bg-[#2e2e3d] rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Variable inputs */}
          {prompt.variables.length > 0 && (
            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#6b6b85] uppercase tracking-wide">
                変数を入力
              </label>
              {prompt.variables.map(v => (
                <div key={v.name}>
                  <label className="flex items-center gap-2 text-xs text-[#e2e2f0] mb-1.5">
                    <span className="font-mono text-[#a695ff]">{`{{${v.name}}}`}</span>
                    {v.description && <span className="text-[#6b6b85]">— {v.description}</span>}
                  </label>
                  <input
                    type="text"
                    value={values[v.name] ?? ''}
                    onChange={e => setValues(prev => ({ ...prev, [v.name]: e.target.value }))}
                    placeholder={v.defaultValue || v.name}
                    className="w-full px-3 py-2.5 bg-[#0f0f13] border border-[#2e2e3d] focus:border-[#7c6aff] text-[#e2e2f0] text-sm rounded-xl outline-none transition-colors"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Preview */}
          <div>
            <label className="block text-xs font-medium text-[#6b6b85] uppercase tracking-wide mb-2">
              プレビュー
            </label>
            <div className="px-4 py-3 bg-[#0f0f13] border border-[#2e2e3d] rounded-xl font-mono text-xs text-[#e2e2f0] whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {resolved.split(/(\[[^\]]+\])/g).map((part, i) =>
                part.startsWith('[') && part.endsWith(']') ? (
                  <span key={i} className="text-amber-400 bg-amber-400/10 rounded px-0.5">{part}</span>
                ) : (
                  <span key={i}>{part}</span>
                )
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#1e1e28]">
          <p className="text-xs text-[#6b6b85]">
            <kbd className="kbd">⌘↩</kbd> でコピー
          </p>
          <button
            onClick={handleCopy}
            className={`btn-primary ${!allFilled && prompt.variables.length > 0 ? 'opacity-60' : ''}`}
          >
            {copied ? (
              <><Check size={14} className="text-emerald-300" /> コピーしました！</>
            ) : (
              <><Copy size={14} /> クリップボードにコピー</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
