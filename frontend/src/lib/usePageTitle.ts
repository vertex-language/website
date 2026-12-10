import { useEffect } from 'react'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Vertex` : 'Vertex | A language for AI, cloud, systems and apps'
  }, [title])
}
