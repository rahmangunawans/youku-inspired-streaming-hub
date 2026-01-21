import { useEffect, useState } from 'react'
import { VideoCard } from '../components/VideoCard'
import { blink } from '../lib/blink'
import type { Video, WatchHistory } from '../types'

export function HistoryPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      if (state.user) {
        loadHistory(state.user.id)
      } else {
        setLoading(false)
      }
    })
    return unsubscribe
  }, [])

  const loadHistory = async (userId: string) => {
    try {
      setLoading(true)

      // Load watch history
      const history = await blink.db.table<WatchHistory>('watch_history').list({
        where: { userId },
        orderBy: { lastWatched: 'desc' },
      })

      // Load unique videos
      const videoIds = [...new Set(history.map((h) => h.videoId))]
      if (videoIds.length > 0) {
        const vids = await blink.db.table<Video>('videos').list({
          where: {
            OR: videoIds.map(id => ({ id }))
          }
        })

        // Sort by watch history order
        const videoMap = new Map(vids.map((v) => [v.id, v]))
        const sortedVideos = videoIds
          .map((id) => videoMap.get(id))
          .filter((v): v is Video => v !== undefined)

        setVideos(sortedVideos)
      }
    } catch (error) {
      console.error('Failed to load history:', error)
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
          <p className="text-muted-foreground">Please sign in to view your watch history</p>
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
        <h1 className="text-3xl font-bold mb-8">Continue Watching</h1>

        {videos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No watch history yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
