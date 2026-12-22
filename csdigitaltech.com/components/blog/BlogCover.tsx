type BlogCoverProps = {
  src: string
  alt: string
  title?: string
  priority?: boolean
  className?: string
}

export function BlogCover({ src, alt, title, priority = false, className }: BlogCoverProps) {
  const imageClass = className ?? 'object-cover'
  const external = !src.startsWith('/')
  const width = external ? 1200 : 1280
  const height = external ? 630 : 720

  return (
    <img
      src={src}
      alt={alt}
      title={title ?? alt}
      width={width}
      height={height}
      decoding={priority ? 'sync' : 'async'}
      className={`absolute inset-0 h-full w-full ${imageClass}`}
    />
  )
}
