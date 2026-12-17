const LINE = "M178 141 L156.5 124.2 L156.5 97 C156.5 88.5 153.5 83 147.5 77.5 C131 63 113 51 96.5 41 C86.5 35 78.2 40 76.8 49.5 L69.6 110 C68.8 118.5 71.5 124.5 77.5 130 L139.7 185.5 L139.7 261 C139.7 272 146.5 278.5 157 278.5 L190 278.5 L190 141 Z";
const BODY = "M178 140 L156.5 123.5 L125 99 C119.5 95 115 95.2 110.5 99 L91.5 116 L152.5 166.5 C157.5 170.8 160.3 176 160.3 183 L160.3 259.5 L190 259.5 L190 140 Z";
const EAR = "M91.5 116 C88.8 114 87.8 112 88.2 108.5 L92.4 70 C93.2 63 98.5 61 103.5 64.8 L133 87.5 C137 91 139 94.5 139 99 L139 109.8 L125 99 C119.5 95 115 95.2 110.5 99 Z";
const NOSE = "M178 131.2 L165 131.2 C157 131.2 154.5 138.5 159.5 143.5 L174.3 158.3 C176.6 160.6 179.4 160.6 181.7 158.3 L196.5 143.5 C201.5 138.5 199 131.2 191 131.2 Z";
/** The right half is the left half mirrored. */
const FLIP = "matrix(-1 0 0 1 356 0)";

/** The site logo: a Y with the ears and nose of a cat. Its colors follow the theme. Same drawing as app/icon.svg. */
export default function Mark() {
  return (
    <svg className="mark" viewBox="50 30 256 256" aria-hidden="true">
      <g className="mark-line"><path d={LINE} /><path d={LINE} transform={FLIP} /></g>
      <g className="mark-body"><path d={BODY} /><path d={BODY} transform={FLIP} /></g>
      <g className="mark-ear"><path d={EAR} /><path d={EAR} transform={FLIP} /></g>
      <path className="mark-line" d={NOSE} />
    </svg>
  );
}
