import './ClinicFront.css';

interface ClinicFrontProps {
  sign: string;
  label: string;
  hours: number;
  minutes: number;
  isOpen: boolean;
}

const SHUTTER_SLATS = [0, 1, 2, 3, 4, 5, 6, 7];

function Shutter({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect className="clinic__shutter" width="34" height="104" />
      {SHUTTER_SLATS.map((slat) => (
        <rect key={slat} className="clinic__slat" x="5" y={7 + slat * 12} width="24" height="5" />
      ))}
    </g>
  );
}

function ClinicWindow({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 236)`}>
      <rect className="clinic__trim" x="-42" y="-8" width="144" height="8" />
      <rect className="clinic__glass" width="60" height="104" />
      <path className="clinic__frame" d="M30 0V104M0 40H60" />
      <Shutter x={-36} />
      <Shutter x={62} />
      <rect className="clinic__trim" x="-42" y="104" width="144" height="10" />
    </g>
  );
}

function Motorbike() {
  return (
    <g transform="translate(470 398)">
      <circle className="clinic__tyre" cx="16" cy="38" r="17" />
      <circle className="clinic__tyre" cx="100" cy="38" r="17" />
      <path className="clinic__bike" d="M8 24q14-16 40-12l12 14h16l10-32h8l4 26q-12 4-14 18H40Q30 22 8 24Z" />
      <path className="clinic__seat" d="M8 14q22-8 44-4l6 8H12Z" />
      <path className="clinic__bar" d="M84-8h16M90-8l10 46" />
    </g>
  );
}

/** The front of the clinic. The clock shows clinic time, and the lights are on during opening hours. */
export function ClinicFront({ sign, label, hours, minutes, isOpen }: ClinicFrontProps) {
  return (
    <svg className="clinic" data-open={isOpen} viewBox="0 44 640 416" role="img" aria-label={label}>
      <circle className="clinic__sun" cx="560" cy="86" r="44" />
      <path className="clinic__far" d="M0 300V190h70v-40h64v60h50v90zM520 300V176h52v-34h68v158z" />

      <path className="clinic__trunk" d="M46 440q6-90-4-190h18q8 100 6 190z" />
      <path className="clinic__leaves" d="M-30 250q-10-60 44-72 16-50 66-36 50-4 52 46 40 26 8 66-26 34-70 18-60 26-100-22Z" />
      <path className="clinic__leaves-light" d="M4 206q14-34 52-32 28-22 52 4-52 0-104 28Z" />

      <path className="clinic__roof" d="M96 128 128 76H520l32 52Z" />
      <path className="clinic__roof-line" d="M112 102H536M160 76l-14 52M224 76l-8 52M288 76l-3 52M360 76l3 52M424 76l8 52M488 76l14 52" />
      <rect className="clinic__wall" x="112" y="128" width="424" height="312" />
      <rect className="clinic__wall-shade" x="112" y="128" width="424" height="14" />
      <rect className="clinic__base" x="112" y="396" width="424" height="44" />

      <rect className="clinic__sign" x="168" y="150" width="236" height="60" rx="4" />
      <text className="clinic__sign-text" x="286" y="192" textAnchor="middle">
        {sign}
      </text>

      <g transform="translate(466 180)">
        <circle className="clinic__clock" r="28" />
        <path className="clinic__hand" d="M0 0V-14" transform={`rotate(${(hours % 12) * 30 + minutes / 2})`} />
        <path className="clinic__hand" d="M0 0V-21" transform={`rotate(${minutes * 6})`} />
      </g>

      <ClinicWindow x={164} />
      <ClinicWindow x={424} />

      <rect className="clinic__trim" x="278" y="230" width="92" height="210" />
      <rect className="clinic__doorway" x="286" y="238" width="76" height="202" />
      <path className="clinic__lamp" d="M324 238v18M312 270a12 14 0 0 1 24 0Z" />
      <path className="clinic__counter" d="M300 440v-62h48v62z" />
      <path className="clinic__door" d="M286 238l-26 14v188h26zM362 238l26 14v188h-26z" />
      <path className="clinic__awning" d="M262 230h124l14 26H248Z" />

      <path className="clinic__pot" d="M210 408h38l-6 32h-26z" />
      <path className="clinic__leaves" d="M229 410q-34-14-26-46 20 8 24 28 0-34 14-46 14 18 0 46 10-20 26-22 0 30-38 40Z" />

      <rect className="clinic__ground" x="-2000" y="440" width="4640" height="20" />
      <Motorbike />
    </svg>
  );
}
