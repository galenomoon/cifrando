type MemberAvatarProps = {
  name: string
  isLarge?: boolean
}

function computeNameHue(name: string) {
  return [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0) * 47 % 360
}

function extractInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
}

export function MemberAvatar({ name, isLarge = false }: MemberAvatarProps) {
  const hue = computeNameHue(name)
  const sizeClassName = isLarge ? 'size-[34px] text-[12px]' : '-ml-1.5 size-[26px] text-[10.5px] first:ml-0'
  return (
    <span
      title={name}
      className={`grid shrink-0 place-items-center rounded-full border-2 border-surface font-semibold ${sizeClassName}`}
      style={{ background: `hsl(${hue} 45% 32%)`, color: `hsl(${hue} 70% 88%)` }}
    >
      {extractInitials(name)}
    </span>
  )
}
