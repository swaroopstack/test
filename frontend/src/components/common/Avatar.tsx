import clsx from "clsx";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  online?: boolean;
  showPresence?: boolean;
}

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// A small deterministic hash of the name picks one of a few ink-tinted
// background shades, so avatars without a photo still feel distinct from
// each other in a member list instead of all rendering identically gray.
const FALLBACK_TINTS = ["bg-ink-600", "bg-ink-500", "bg-signal-600"];
function tintFor(name: string): string {
  const sum = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return FALLBACK_TINTS[sum % FALLBACK_TINTS.length];
}

export function Avatar({ name, src, size = "md", online, showPresence = false }: AvatarProps) {
  return (
    <div className="relative inline-flex shrink-0">
      {src ? (
        <img
          src={src}
          alt={name}
          className={clsx("rounded-full object-cover", SIZE_CLASSES[size])}
        />
      ) : (
        <div
          className={clsx(
            "flex items-center justify-center rounded-full font-medium text-ink-100",
            SIZE_CLASSES[size],
            tintFor(name)
          )}
        >
          {initials(name)}
        </div>
      )}
      {showPresence && (
        <span
          className={clsx(
            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-ink-900",
            online ? "bg-presence-online" : "bg-ink-500"
          )}
          aria-label={online ? "Online" : "Offline"}
        />
      )}
    </div>
  );
}
