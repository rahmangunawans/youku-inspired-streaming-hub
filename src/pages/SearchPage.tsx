import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { VideoCard } from '../components/VideoCard'
import { blink } from '../lib/blink'
import type { Video } from '../types'

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [searchQuery, setSearchQuery] = useState(query)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query) {
      performSearch(query)
    }
  }, [query])

  const performSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setVideos([])
      return
    }

    try {
      setLoading(true)

      // Search in title and description
      const results = await blink.db.sql<Video>(`
        SELECT * FROM videos
        WHERE status = 'published'
          AND (title LIKE ? OR description LIKE ?)
        ORDER BY views DESC
        LIMIT 50
      `, [`%${searchTerm}%`, `%${searchTerm}%`])

      setVideos(results.rows)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery })
    }
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Search Videos</h1>

          <form onSubmit={handleSearch} className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for movies, series, anime..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-full border bg-muted/50 text-base focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
            />
          </form>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
              <p className="text-muted-foreground">Searching...</p>
            </div>
          </div>
        ) : videos.length > 0 ? (
          <div>
            <p className="text-muted-foreground mb-6">
              Found {videos.length} result{videos.length !== 1 ? 's' : ''} for "{query}"
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        ) : query ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No results found for "{query}"</p>
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Enter a search term to find videos</p>
          </div>
        )}
      </div>
    </div>
  )
}
