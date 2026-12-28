/**
 * src/arcade/symptom-art.tsx — প্রতীকী লক্ষণ চিত্র (Schematic Symptom Illustrations)
 *
 * The visual layer is two-tier:
 *  1. REAL photographs from the appendix-5 handbook (symptom-photos.ts)
 *     — used wherever a genuine field photo of the concept exists.
 *  2. These SCHEMATIC diagrams — same style CABI/extension field guides
 *     use — for rice-specific symptoms and abstract concepts (ETL, IPM
 *     practices) that have no photo in the handbook.
 * the same style CABI/extension field guides use — not photorealistic
 * renders. They turn a text description ("পাতার কিনারা ঢেউখেলানো হলুদ দাগ")
 * into something a learner reads visually first, text second.
 *
 * Every illustration shares one 198×198 canvas so the SAME markup can be
 * cropped into a 3×3 grid for the jigsaw-reassembly mechanic just by
 * changing the outer <svg viewBox> — no separate slicing logic needed.
 */

export type VisualKind =
  | 'blb' | 'blast' | 'hopper_burn' | 'gall_midge' | 'etl' | 'bio_control' | 'healthy'
  // IPM Sorter bin icons (SortGame.tsx)
  | 'cultural_control' | 'chemical_control';

const CANVAS = 198;

function LeafBase({ fill = '#2f7d32' }: { fill?: string }) {
  return <path d="M99 18 C40 40 18 100 40 160 C60 188 99 190 99 190 C99 190 138 188 158 160 C180 100 158 40 99 18 Z" fill={fill} />;
}

function Midrib() {
  return <line x1="99" y1="30" x2="99" y2="182" stroke="#1b4d1f" strokeWidth="3" strokeLinecap="round" />;
}

/** Inner artwork per symptom, always drawn on the full 198×198 canvas. */
function SymptomArt({ kind }: { kind: VisualKind }) {
  switch (kind) {
    case 'blb': // Bacterial Leaf Blight — wavy yellow-tan streaks from the leaf margin
      return (
        <g>
          <LeafBase />
          <Midrib />
          <path d="M40 60 C70 68 70 90 50 100 C75 108 78 130 55 140 C82 146 86 165 68 172"
            fill="none" stroke="#e8c84a" strokeWidth="10" strokeLinecap="round" opacity="0.85" />
          <path d="M40 60 C70 68 70 90 50 100 C75 108 78 130 55 140 C82 146 86 165 68 172"
            fill="none" stroke="#9a6b1f" strokeWidth="2.5" opacity="0.6" />
        </g>
      );
    case 'blast': // Rice Blast — eye-shaped (spindle) lesions, grey centre / brown margin
      return (
        <g>
          <LeafBase />
          <Midrib />
          {[[70, 70], [120, 95], [85, 130], [130, 150]].map(([cx, cy], i) => (
            <g key={i}>
              <ellipse cx={cx} cy={cy} rx="16" ry="7" fill="#8a5a2b" transform={`rotate(${20 + i * 15} ${cx} ${cy})`} />
              <ellipse cx={cx} cy={cy} rx="9" ry="3.5" fill="#d9d2b8" transform={`rotate(${20 + i * 15} ${cx} ${cy})`} />
            </g>
          ))}
        </g>
      );
    case 'hopper_burn': // Brown Planthopper — expanding scorched/golden patch from the base
      return (
        <g>
          <LeafBase />
          <Midrib />
          <path d="M99 190 C99 140 90 110 70 90 C110 110 120 140 120 190 Z" fill="#b08030" opacity="0.9" />
          <path d="M99 190 C99 155 94 130 82 112 C106 128 112 150 112 190 Z" fill="#7a5420" opacity="0.8" />
        </g>
      );
    case 'gall_midge': // Gall Midge — the whorl grows as a hollow onion-leaf-like tube
      return (
        <g>
          <LeafBase fill="#3a8a3e" />
          <path d="M99 30 C92 60 92 150 99 185 C106 150 106 60 99 30 Z" fill="#cfe8a0" />
          <ellipse cx="99" cy="32" rx="7" ry="10" fill="#9fcf70" />
        </g>
      );
    case 'etl': // Economic Threshold Level — an abstract gauge, not a leaf symptom
      return (
        <g>
          <circle cx="99" cy="99" r="70" fill="none" stroke="#e8c84a" strokeWidth="10" />
          <path d="M99 99 L140 60" stroke="#e8c84a" strokeWidth="8" strokeLinecap="round" />
          <circle cx="99" cy="99" r="8" fill="#e8c84a" />
          <path d="M55 140 A70 70 0 0 1 143 140" fill="none" stroke="#c0392b" strokeWidth="10" strokeLinecap="round" />
        </g>
      );
    case 'bio_control': // Beneficial insect (ladybird) on a healthy leaf — biological control
      return (
        <g>
          <LeafBase fill="#3a9142" />
          <Midrib />
          <circle cx="120" cy="90" r="18" fill="#c0392b" />
          <line x1="120" y1="72" x2="120" y2="108" stroke="#1b1b1b" strokeWidth="2" />
          <circle cx="113" cy="82" r="2.5" fill="#1b1b1b" />
          <circle cx="127" cy="82" r="2.5" fill="#1b1b1b" />
          <circle cx="113" cy="98" r="2.5" fill="#1b1b1b" />
        </g>
      );
    case 'cultural_control': // IPM Sorter — cultural/mechanical: furrow rows, sun, hoe'd field
      return (
        <g>
          <rect x="0" y="0" width="198" height="198" fill="#0f2e14" />
          <circle cx="150" cy="48" r="20" fill="#e8c84a" />
          <path d="M20 150 C60 130 80 140 99 142 C120 144 150 132 178 146" stroke="#3a8a3e" strokeWidth="4" fill="none" />
          <path d="M28 158 C64 146 84 152 99 154 C122 156 148 148 172 158" stroke="#2f7d32" strokeWidth="3" fill="none" opacity="0.8" />
          <path d="M30 120 C60 108 84 116 99 118 C124 120 150 110 170 120" stroke="#5ea862" strokeWidth="3" fill="none" opacity="0.8" />
          <path d="M99 76 L99 116" stroke="#c9a24b" strokeWidth="5" strokeLinecap="round" />
          <path d="M78 82 L99 76 L120 82" stroke="#c9a24b" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'chemical_control': // IPM Sorter — chemical: spray nozzle + droplets, last resort
      return (
        <g>
          <rect x="0" y="0" width="198" height="198" fill="#0f2e14" />
          <path d="M99 118 L99 168" stroke="#3fae46" strokeWidth="22" strokeLinecap="round" />
          <path d="M99 118 C70 108 46 96 40 78" stroke="#c9c9c9" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M40 78 L34 64 L52 68 Z" fill="#c9c9c9" />
          {[[46, 52], [30, 50], [54, 40], [38, 36], [48, 24], [30, 28]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.2" fill="#9fd6ff" opacity={0.9} />
          ))}
          <path d="M158 30 L172 52 L166 52 L176 68 L156 68 L162 52 L156 52 Z" fill="#e8c84a" transform="rotate(12 166 50)" />
        </g>
      );
    case 'healthy':
    default:
      return (
        <g>
          <LeafBase fill="#3fae46" />
          <Midrib />
        </g>
      );
  }
}

export interface JigsawCrop {
  row: number; // 0..cols-1, top to bottom
  col: number; // 0..cols-1, left to right
  cols: number; // grid size, e.g. 3 for a 3x3 jigsaw
}

export interface SymptomIllustrationProps {
  kind: VisualKind;
  size?: number;
  /** When set, renders only this grid cell of the same artwork (for the jigsaw). */
  crop?: JigsawCrop;
  className?: string;
}

/**
 * Renders a symptom illustration, or (with `crop`) a single cropped tile of
 * it. Cropping is done purely with the SVG `viewBox` — the inner artwork is
 * never duplicated or re-measured, so a jigsaw tile is guaranteed to line up
 * with its neighbours when reassembled.
 */
export function SymptomIllustration({ kind, size = 96, crop, className }: SymptomIllustrationProps) {
  const cell = crop ? CANVAS / crop.cols : CANVAS;
  const viewBox = crop
    ? `${crop.col * cell} ${crop.row * cell} ${cell} ${cell}`
    : `0 0 ${CANVAS} ${CANVAS}`;
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={kind}
      style={{ background: '#0f2e14', borderRadius: crop ? 6 : 12, display: 'block' }}
    >
      <SymptomArt kind={kind} />
    </svg>
  );
}
