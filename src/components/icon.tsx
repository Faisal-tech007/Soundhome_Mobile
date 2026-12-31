import Svg, { Path } from 'react-native-svg';

const solid = {
  play: 'M7 4l14 8-14 8z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  next: 'M5 5l10 7-10 7zM16 5h3v14h-3z',
  previous: 'M19 5L9 12l10 7zM5 5h3v14H5z',
};
const outline = {
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M15 5l-7 7 7 7',
  down: 'M5 9l7 7 7-7',
  heart: 'M12 20C2 13 4 4.5 8.5 4.5c2 0 3.5 1.5 3.5 3 0-1.5 1.5-3 3.5-3C20 4.5 22 13 12 20z',
  comment: 'M4 5h16v11H9l-5 4z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  ticket: 'M3 7h18v3.5a1.5 1.5 0 0 0 0 3V17H3v-3.5a1.5 1.5 0 0 0 0-3zM14 7v10',
  earnings: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  forward: 'M9 5l7 7-7 7',
  check: 'M5 13l4 4L19 7',
  minus: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c1-5 4-7 8-7s7 2 8 7',
};

export type IconName = keyof typeof solid | keyof typeof outline;
type Props = { name: IconName; color: string; size?: number; filled?: boolean };

/** Always decoration: the button or text around it carries the name for screen readers. */
export function Icon({ name, color, size = 24, filled }: Props) {
  if (name in solid) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={solid[name as keyof typeof solid]} fill={color} />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={outline[name as keyof typeof outline]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
