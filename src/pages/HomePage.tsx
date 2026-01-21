import { useEffect, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Carousel } from '../components/Carousel'
import { VideoCard } from '../components/VideoCard'
import { blink } from '../lib/blink'
import type { Video, Category } from '../types'

export function HomePage() {
  const [featuredVideos, setFeaturedVideos] = useState<Video[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [videosByCategory, setVideosByCategory] = useState<Record<string, Video[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Load featured videos for carousel
      const featured = await blink.db.table<Video>('videos').list({
        where: { isFeatured: "1", status: "published" },
        orderBy: { createdAt: 'desc' },
        limit: 5,
      })
      setFeaturedVideos(featured)

      // Load categories
      const cats = await blink.db.table<Category>('categories').list({
        orderBy: { sortOrder: 'asc' },
      })
      setCategories(cats)

      // Load videos for each category
      const videosMap: Record<string, Video[]> = {}
      for (const category of cats) {
        const videos = await blink.db.table<Video>('videos').list({
          where: { categoryId: category.id, status: "published" },
          orderBy: { createdAt: 'desc' },
          limit: 12,
        })
        videosMap[category.id] = videos
      }
      setVideosByCategory(videosMap)
    } catch (error) {
      console.error('Failed to load data:', error)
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

  return (
    <div className="min-h-screen">
      {/* Hero Carousel */}
      {featuredVideos.length > 0 && (
        <div className="container mx-auto px-4 pt-8 pb-12">
          <Carousel videos={featuredVideos} />
        </div>
      )}

      {/* Category Sections */}
      <div className="container mx-auto px-4 space-y-12 pb-16">
        {categories.map((category) => {
          const videos = videosByCategory[category.id] || []
          if (videos.length === 0) return null

          return (
            <section key={category.id}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{category.icon}</span>
                  <h2 className="text-2xl font-bold">{category.name}</h2>
                </div>
                <Link
                  to={`/category/${category.slug}`}
                  className="flex items-center space-x-1 text-sm text-primary hover:underline"
                >
                  <span>View All</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {videos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </section>
          )
        })}

        {/* Empty State */}
        {categories.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No videos available yet.</p>
            <Link
              to="/admin"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
            >
              <span>Add Videos</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
