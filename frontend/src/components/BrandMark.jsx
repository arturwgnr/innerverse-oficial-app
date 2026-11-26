// The real logo (EDITS.md batch 2: /fav/icon/fav.png is the logo now),
// replacing the old "✦" text glyph in a tinted circle wherever the brand
// shows up: landing nav and footer, login/register.
export function BrandMark({ size = 30, withName = true, name = "Innerverse", className = "" }) {
  return (
    <span className={`brand-mark ${className}`}>
      <img
        src="/icon/fav-192.png"
        alt=""
        width={size}
        height={size}
        className="brand-mark-logo"
        style={{ width: size, height: size }}
      />
      {withName && <span className="brand-mark-name">{name}</span>}
    </span>
  );
}
