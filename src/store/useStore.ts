import { useState, useCallback, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Prompt, Category, AppState } from '../types'

const STORAGE_KEY = 'prompter_data'

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'writing', name: 'ライティング', color: '#7c6aff', icon: '✍️' },
  { id: 'coding', name: 'コーディング', color: '#22d3ee', icon: '💻' },
  { id: 'analysis', name: '分析', color: '#f59e0b', icon: '🔍' },
  { id: 'creative', name: 'クリエイティブ', color: '#ec4899', icon: '🎨' },
  { id: 'business', name: 'ビジネス', color: '#10b981', icon: '📊' },
]

const SAMPLE_PROMPTS: Prompt[] = [
  {
    id: uuidv4(),
    title: 'コードレビュー',
    content: '以下の{{言語}}コードをレビューしてください。\n\n```{{言語}}\n{{コード}}\n```\n\n以下の観点で分析してください：\n1. バグや潜在的な問題\n2. パフォーマンスの改善点\n3. 読みやすさとベストプラクティス\n4. セキュリティの懸念点',
    category: 'coding',
    tags: ['review', 'debug'],
    variables: [
      { name: '言語', defaultValue: 'TypeScript', description: 'プログラミング言語' },
      { name: 'コード', defaultValue: '', description: 'レビュー対象のコード' },
    ],
    isFavorite: true,
    usageCount: 12,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: uuidv4(),
    title: 'ブログ記事の構成',
    content: '「{{テーマ}}」についてのブログ記事を書いてください。\n\n対象読者：{{対象読者}}\n文字数の目安：{{文字数}}字\nトーン：{{トーン}}\n\nSEOを意識した見出し構成と、読者が最後まで読みたくなる構成にしてください。',
    category: 'writing',
    tags: ['blog', 'seo', 'content'],
    variables: [
      { name: 'テーマ', defaultValue: '', description: '記事のテーマ' },
      { name: '対象読者', defaultValue: '初心者', description: '想定読者層' },
      { name: '文字数', defaultValue: '2000', description: '目安文字数' },
      { name: 'トーン', defaultValue: '親しみやすく丁寧', description: '文体・トーン' },
    ],
    isFavorite: false,
    usageCount: 7,
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: uuidv4(),
    title: 'データ分析レポート',
    content: '以下のデータを分析し、レポートを作成してください。\n\nデータ：\n{{データ}}\n\n分析の目的：{{目的}}\n\n以下を含めてください：\n- 主要なトレンドと洞察\n- 異常値や注目すべき点\n- {{目的}}に基づく具体的な推奨事項',
    category: 'analysis',
    tags: ['data', 'report', 'insights'],
    variables: [
      { name: 'データ', defaultValue: '', description: '分析するデータ' },
      { name: '目的', defaultValue: '業績改善', description: '分析の目的' },
    ],
    isFavorite: true,
    usageCount: 5,
    createdAt: Date.now() - 86400000 * 7,
    updatedAt: Date.now() - 86400000 * 4,
  },
]

function loadFromStorage(): { prompts: Prompt[]; categories: Category[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { prompts: SAMPLE_PROMPTS, categories: DEFAULT_CATEGORIES }
}

function saveToStorage(prompts: Prompt[], categories: Category[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ prompts, categories }))
}

export function useStore() {
  const [state, setState] = useState<AppState>(() => {
    const { prompts, categories } = loadFromStorage()
    return {
      prompts,
      categories,
      selectedCategory: null,
      searchQuery: '',
      sortBy: 'updatedAt',
      viewMode: 'grid',
    }
  })

  useEffect(() => {
    saveToStorage(state.prompts, state.categories)
  }, [state.prompts, state.categories])

  const createPrompt = useCallback((data: Partial<Prompt>): Prompt => {
    const now = Date.now()
    const prompt: Prompt = {
      id: uuidv4(),
      title: '',
      content: '',
      category: '',
      tags: [],
      variables: [],
      isFavorite: false,
      usageCount: 0,
      createdAt: now,
      updatedAt: now,
      ...data,
    }
    setState(s => ({ ...s, prompts: [prompt, ...s.prompts] }))
    return prompt
  }, [])

  const updatePrompt = useCallback((id: string, data: Partial<Prompt>) => {
    setState(s => ({
      ...s,
      prompts: s.prompts.map(p =>
        p.id === id ? { ...p, ...data, updatedAt: Date.now() } : p
      ),
    }))
  }, [])

  const deletePrompt = useCallback((id: string) => {
    setState(s => ({ ...s, prompts: s.prompts.filter(p => p.id !== id) }))
  }, [])

  const incrementUsage = useCallback((id: string) => {
    setState(s => ({
      ...s,
      prompts: s.prompts.map(p =>
        p.id === id ? { ...p, usageCount: p.usageCount + 1, updatedAt: Date.now() } : p
      ),
    }))
  }, [])

  const toggleFavorite = useCallback((id: string) => {
    setState(s => ({
      ...s,
      prompts: s.prompts.map(p =>
        p.id === id ? { ...p, isFavorite: !p.isFavorite } : p
      ),
    }))
  }, [])

  const setSelectedCategory = useCallback((cat: string | null) => {
    setState(s => ({ ...s, selectedCategory: cat }))
  }, [])

  const setSearchQuery = useCallback((q: string) => {
    setState(s => ({ ...s, searchQuery: q }))
  }, [])

  const setSortBy = useCallback((sort: AppState['sortBy']) => {
    setState(s => ({ ...s, sortBy: sort }))
  }, [])

  const setViewMode = useCallback((mode: AppState['viewMode']) => {
    setState(s => ({ ...s, viewMode: mode }))
  }, [])

  const filteredPrompts = state.prompts
    .filter(p => {
      if (state.selectedCategory === '__favorites__') return p.isFavorite
      if (state.selectedCategory && p.category !== state.selectedCategory) return false
      if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase()
        return (
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
        )
      }
      return true
    })
    .sort((a, b) => {
      if (state.sortBy === 'title') return a.title.localeCompare(b.title)
      if (state.sortBy === 'usageCount') return b.usageCount - a.usageCount
      if (state.sortBy === 'createdAt') return b.createdAt - a.createdAt
      return b.updatedAt - a.updatedAt
    })

  return {
    ...state,
    filteredPrompts,
    createPrompt,
    updatePrompt,
    deletePrompt,
    incrementUsage,
    toggleFavorite,
    setSelectedCategory,
    setSearchQuery,
    setSortBy,
    setViewMode,
  }
}
