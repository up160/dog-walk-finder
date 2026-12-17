export default function VizslaIcon({ size = 28 }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 80 60" fill="none">
      {/* Body */}
      <ellipse cx="30" cy="38" rx="18" ry="10" fill="#C47A1A"/>
      {/* Neck */}
      <path d="M42 30 L48 20 L54 20 L50 32 Z" fill="#C47A1A"/>
      {/* Head */}
      <ellipse cx="54" cy="17" rx="10" ry="9" fill="#C47A1A"/>
      {/* Floppy ear */}
      <ellipse cx="60" cy="24" rx="5" ry="10" fill="#A86010" transform="rotate(15 60 24)"/>
      {/* Snout */}
      <ellipse cx="62" cy="19" rx="7" ry="5" fill="#C47A1A"/>
      {/* Nose */}
      <ellipse cx="68" cy="18" rx="2.5" ry="2" fill="#5C2E00"/>
      {/* Eye */}
      <circle cx="56" cy="13" r="2" fill="#3D1500"/>
      {/* Tail — high set, curves back */}
      <path d="M14 34 Q4 22 8 12" stroke="#C47A1A" strokeWidth="4" strokeLinecap="round"/>
      {/* Legs */}
      <rect x="19" y="46" width="5" height="13" rx="2.5" fill="#B06810"/>
      <rect x="27" y="46" width="5" height="13" rx="2.5" fill="#B06810"/>
      <rect x="36" y="46" width="5" height="13" rx="2.5" fill="#B06810"/>
      <rect x="43" y="46" width="5" height="11" rx="2.5" fill="#B06810"/>
    </svg>
  );
}
