import { Link } from 'react-router-dom'
import { Play, Star, Clock } from 'lucide-react'
import type { Video } from '../types'

interface VideoCardProps {
  video: Video
}

export function VideoCard({ video }: VideoCardProps) {
  const formatDuration = (seconds: number | null) => {
    if (!seconds) return ''
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  return (
    <Link
      to={`/video/${video.slug}`}
      className="group block relative rounded-lg overflow-hidden bg-muted/30 hover:ring-2 hover:ring-primary hover:shadow-elegant transition-all duration-300"
    >
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden">
        {video.posterUrl ? (
          <img
            src={video.posterUrl}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <Play className="h-16 w-16 text-muted-foreground/50" />
          </div>
        )}

        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/90">
            <Play className="h-8 w-8 text-primary-foreground fill-current" />
          </div>
        </div>

        {/* Duration Badge */}
        {video.duration && (
          <div className="absolute bottom-2 right-2 flex items-center space-x-1 bg-black/80 text-white text-xs px-2 py-1 rounded">
            <Clock className="h-3 w-3" />
            <span>{formatDuration(video.duration)}</span>
          </div>
        )}

        {/* Featured Badge */}
        {video.isFeatured === 1 && (
          <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
            Featured
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors">
          {video.title}
        </h3>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            {video.rating > 0 && (
              <>
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                <span>{video.rating.toFixed(1)}</span>
              </>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {video.year && <span>{video.year}</span>}
            {video.country && <span>• {video.country}</span>}
          </div>
        </div>

        {video.type === 'series' && (
          <div className="text-xs text-muted-foreground">
            TV Series
          </div>
        )}
      </div>
    </Link>
  )
}
