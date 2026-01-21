import { useEffect, useState } from 'react'
import { VideoCard } from '../components/VideoCard'
import { blink } from '../lib/blink'
import type { Video, Watchlist } from '../types'

export function WatchlistPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      if (state.user) {
        loadWatchlist(state.user.id)
      } else {
        setLoading(false)
      }
    })
    return unsubscribe
  }, [])

  const loadWatchlist = async (userId: string) => {
    try {
      setLoading(true)

      // Load watchlist items
      const items = await blink.db.table<Watchlist>('watchlist').list({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      })

      // Load videos
      const videoIds = items.map((item) => item.videoId)
      if (videoIds.length > 0) {
        const vids = await blink.db.table<Video>('videos').list({
          where: {
            OR: videoIds.map(id => ({ id }))
          }
        })
        setVideos(vids)
      }
    } catch (error) {
      console.error('Failed to load watchlist:', error)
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

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Please sign in to view your watchlist</p>
          <button
            onClick={() => blink.auth.login(window.location.href)}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Watchlist</h1>

        {videos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Your watchlist is empty</p>
          </div>
        )}
      </div>
    </div>
  )
}
