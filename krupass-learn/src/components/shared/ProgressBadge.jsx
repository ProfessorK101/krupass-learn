export default function ProgressBadge({ percent = 0, size = "sm" }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const full = p === 100;
  return (
    <span 
      className={`progress-badge progress-badge--${size} ${full ? "progress-badge--full" : ""}`} 
      title={`${p}% complete`}
    >
      {p}%
    </span>
  );
}
