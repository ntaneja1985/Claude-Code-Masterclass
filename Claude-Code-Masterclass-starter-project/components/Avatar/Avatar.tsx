import styles from "./Avatar.module.css"

interface AvatarProps {
  name: string
}

function getInitials(name: string) {
  const trimmed = name.trim()
  const isPascalCase = /^[A-Z][a-z]+(?:[A-Z][a-z]+)+$/.test(trimmed)

  if (isPascalCase) {
    return (trimmed.match(/[A-Z]/g) ?? []).slice(0, 2).join("")
  }

  return trimmed.charAt(0).toUpperCase()
}

export default function Avatar({ name }: AvatarProps) {
  return <div className={styles.avatar}>{getInitials(name)}</div>
}
