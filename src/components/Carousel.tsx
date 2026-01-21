import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Play, Info } from 'lucide-react'
import type { Video } from '../types'

interface CarouselProps {
  videos: Video[]
}

export function Carousel({ videos }: CarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % videos.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [videos.length])

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % videos.length)
  }

  if (videos.length === 0) return null

  const currentVideo = videos[currentIndex]

  return (
    <div className="relative w-full h-[500px] md:h-[600px] rounded-lg overflow-hidden group">
      {/* Background Image */}
      <div className="absolute inset-0">
        {currentVideo.bannerUrl || currentVideo.posterUrl ? (
          <img
            src={currentVideo.bannerUrl || currentVideo.posterUrl || ''}
            alt={currentVideo.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/20 to-accent/20" />
        )}
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white drop-shadow-lg">
              {currentVideo.title}
            </h1>

            {currentVideo.description && (
              <p className="text-sm md:text-base text-white/90 line-clamp-3 drop-shadow">
                {currentVideo.description}
              </p>
            )}

            <div className="flex items-center space-x-4 text-sm text-white/80">
              {currentVideo.year && <span>{currentVideo.year}</span>}
              {currentVideo.country && (
                <>
                  <span>•</span>
                  <span>{currentVideo.country}</span>
                </>
              )}
              {currentVideo.type === 'series' && (
                <>
                  <span>•</span>
                  <span>TV Series</span>
                </>
              )}
            </div>

            <div className="flex items-center space-x-4 pt-2">
              <Link
                to={`/video/${currentVideo.slug}`}
                className="flex items-center space-x-2 px-6 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 hover:shadow-glow transition-all font-medium"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>Watch Now</span>
              </Link>

              <Link
                to={`/video/${currentVideo.slug}`}
                className="flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-colors font-medium"
              >
                <Info className="h-5 w-5" />
                <span>More Info</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 hover:bg-black/70 transition-all flex items-center justify-center"
        aria-label="Previous"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 hover:bg-black/70 transition-all flex items-center justify-center"
        aria-label="Next"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2">
        {videos.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
