const avatarStyles = [
  "bg-gradient-to-br from-gold to-candy text-forest-950",
  "bg-gradient-to-br from-forest-600 to-gold text-forest-950",
  "bg-gradient-to-br from-candy to-forest-700 text-cream",
  "bg-gradient-to-br from-cream-300 to-gold-600 text-forest-950",
  "bg-gradient-to-br from-forest-700 to-cream-300 text-forest-950",
];

const sizeStyles = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-lg",
};

interface AvatarProps {
  username: string;
  size?: keyof typeof sizeStyles;
  className?: string;
}

function hashName(name: string): number {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997;
  }
  return hash;
}

export function Avatar({ username, size = "md", className = "" }: AvatarProps) {
  const initials = username.slice(0, 2).toUpperCase();
  const style = avatarStyles[hashName(username) % avatarStyles.length];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 font-extrabold ${sizeStyles[size]} ${style} ${className}`}
    >
      {initials}
    </span>
  );
}
