import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { VideoCard } from '../components/VideoCard'
import { blink } from '../lib/blink'
import type { Video, Category } from '../types'

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [category, setCategory] = useState<Category | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (slug) {
      loadCategory()
    }
  }, [slug])

  const loadCategory = async () => {
    if (!slug) return

    try {
      setLoading(true)

      // Load category
      const cats = await blink.db.table<Category>('categories').list({
        where: { slug },
        limit: 1,
      })

      if (cats.length === 0) {
        setLoading(false)
        return
      }

      const categoryData = cats[0]
      setCategory(categoryData)

      // Load videos
      const vids = await blink.db.table<Video>('videos').list({
        where: { categoryId: categoryData.id, status: "published" },
        orderBy: { createdAt: 'desc' },
      })
      setVideos(vids)
    } catch (error) {
      console.error('Failed to load category:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Category not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-4xl">{category.icon}</span>
            <h1 className="text-3xl md:text-4xl font-bold">{category.name}</h1>
          </div>
          {category.description && (
            <p className="text-muted-foreground">{category.description}</p>
          )}
        </div>

        {/* Videos Grid */}
        {videos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No videos available in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
