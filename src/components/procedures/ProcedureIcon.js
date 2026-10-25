// Line illustrations for the five procedures, in the same order as the content data.
const icons = [
  // Abdominal wall reconstruction
  <>
    <path d="M22 9c-7 15 2 22 2 31s-2 20-6 31M58 9c7 15-2 22-2 31s2 20 6 31" />
    <path d="M40 12v56" opacity=".45" />
    {[25, 39, 53].map((y) => (
      <path key={y} d={`M31 ${y}h4m10 0h4`} />
    ))}
  </>,
  // Hernia repair
  <>
    <path d="M7 48h18c0-30 30-30 30 0h18M8 60h64" />
    <path d="M32 49q8 13 16 0" strokeDasharray="3 5" />
  </>,
  // Gallbladder removal
  <>
    <path d="M42 10c-2 17 14 27 14 42a19 19 0 1 1-38 0c0-15 18-27 20-42z" />
    <circle cx="37" cy="54" r="5" />
    <path d="M63 16v12m-6-6h12" opacity=".5" />
  </>,
  // Appendectomy
  <>
    <path d="M16 20c15-9 39-5 44 12 3 11-2 16-8 22-5 5-2 13 4 13" />
    <path d="M19 30c12-7 26-4 30 5 4 8-5 11-8 19-3 9 3 18 12 18" />
  </>,
  // Cyst removal
  <>
    <path d="M10 62q13-5 27-1t33 0" opacity=".5" />
    <ellipse cx="40" cy="39" rx="20" ry="17" />
    <circle cx="40" cy="38" r="7" />
    <path d="M39 32l3 2" opacity=".4" />
  </>,
];

export default function ProcedureIcon({ type = 0 }) {
  return (
    <svg
      className="procedure-icon"
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[type]}
    </svg>
  );
}
