interface AvatarProps {
  name: string
  size?: 'small' | 'medium' | 'large'
  imageUrl?: string
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function Avatar({ name, size = 'medium', imageUrl }: AvatarProps) {
  return (
    <span
      className={`ui-avatar ui-avatar--${size}`}
      role="img"
      aria-label={name}
    >
      {imageUrl ? <img src={imageUrl} alt="" /> : getInitials(name)}
    </span>
  )
}
