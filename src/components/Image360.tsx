import React, { useRef, useState, useEffect } from 'react'

interface Image360Props {
  src: string
  alt: string
  className?: string
  autoRotate?: boolean
  interactive?: boolean
}

const Image360: React.FC<Image360Props> = ({
  src,
  alt,
  autoRotate = true,
  interactive = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [rotation, setRotation] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)
  const dragSensitivity = 0.5

  // Auto-rotation effect
  useEffect(() => {
    if (!autoRotate) return

    const interval = setInterval(() => {
      setRotation(prev => (prev + 0.5) % 360)
    }, 30)

    return () => clearInterval(interval)
  }, [autoRotate])

  // Mouse drag interaction
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!interactive) return
    setIsDragging(true)
    setDragStart(e.clientX)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !interactive) return

    const delta = e.clientX - dragStart
    setRotation(prev => (prev + delta * dragSensitivity) % 360)
    setDragStart(e.clientX)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Touch drag interaction
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!interactive) return
    setIsDragging(true)
    setDragStart(e.touches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !interactive) return

    const delta = e.touches[0].clientX - dragStart
    setRotation(prev => (prev + delta * dragSensitivity) % 360)
    setDragStart(e.touches[0].clientX)
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
  }

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
      style={{
        perspective: '1000px',
        width: '100%',
        height: '100%',
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotation}deg)`,
          transition: isDragging ? 'none' : 'transform 0.1s ease-out',
        }}
      >
        <img
          src={src}
          alt={alt}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          draggable={false}
        />
      </div>

      {/* Subtle indicator when interactive */}
      {interactive && (
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '11px',
            color: 'rgba(0, 0, 0, 0.4)',
            pointerEvents: 'none',
            opacity: isDragging ? 0 : 0.5,
            transition: 'opacity 0.3s ease',
            whiteSpace: 'nowrap',
          }}
        >
          Drag to rotate
        </div>
      )}
    </div>
  )
}

export default Image360
