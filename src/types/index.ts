export interface Prompt {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  variables: Variable[]
  isFavorite: boolean
  usageCount: number
  createdAt: number
  updatedAt: number
}

export interface Variable {
  name: string
  defaultValue: string
  description: string
}

export interface Category {
  id: string
  name: string
  color: string
  icon: string
}

export interface AppState {
  prompts: Prompt[]
  categories: Category[]
  selectedCategory: string | null
  searchQuery: string
  sortBy: 'updatedAt' | 'usageCount' | 'title' | 'createdAt'
  viewMode: 'grid' | 'list'
}
