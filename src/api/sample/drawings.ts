export type Drawing = { background: string; shapes: { path: string; fill: string }[] };

// Drawn on a 100 by 100 square. Drawings from the clickable prototype, standing in for real covers and photos.

export const covers = {
  rice: {
    background: '#E8A5B8', shapes: [
      { path: 'M20 56a30 30 0 0 1 60 0z', fill: '#FF6048'},
      { path: 'M12 55h76a38 33 0 0 1-76 0z', fill: '#1B3FD6'},
      { path: 'M35 86h30v6H35z', fill: '#14110F'},
      { path: 'M36 40a5 5 0 1 0 .1 0zM52 32a4 4 0 1 0 .1 0zM64 43a5 5 0 1 0 .1 0zM50 45a3 3 0 1 0 .1 0zM9 53h82v6H9z', fill: '#FFF4DD'}]},
  bridge: {
    background: '#8EC5F0', shapes: [
      { path: 'M0 66h100v34H0z', fill: '#12358F'},
      { path: 'M0 50h100v9H0zM12 59h7v22h-7zM39 59h7v22h-7zM66 59h7v22h-7zM93 59h7v22h-7z', fill: '#F6F3EE'},
      { path: 'M70 12a14 14 0 1 0 .1 0z', fill: '#FF6048'},
      { path: 'M22 40h16v10H22zM52 43h12v7H52z', fill: '#14110F'}]},
  lantern: {
    background: '#3A1D4A', shapes: [
      { path: 'M50 12a38 38 0 1 0 .1 0z', fill: '#F2B84B'},
      { path: 'M37 36h26l7 40H30z', fill: '#FF6048'},
      { path: 'M41 25h18v9H41zM28 77h44v8H28z', fill: '#14110F'},
      { path: 'M50 44q9 12 0 24-9-12 0-24z', fill: '#FFF4DD'}]},
  dust: {
    background: '#EDBE7A', shapes: [
      { path: 'M0 60q30-26 58-4t42-8v52H0z', fill: '#B9592B'},
      { path: 'M0 78q36-18 100 4v18H0z', fill: '#6E2A18'},
      { path: 'M28 14a12 12 0 1 0 .1 0z', fill: '#FFF4DD'},
      { path: 'M70 30h3v24h-3zM60 30q11-12 23 0-11-5-23 0z', fill: '#2F1A12'}]},
  zobo: {
    background: '#A9D8CC', shapes: [
      { path: 'M28 20h44l-7 66H35z', fill: '#FFFFFF'},
      { path: 'M30.500 40h39l-4.500 42H35z', fill: '#8C1236'},
      { path: 'M38 46l12-4 4 12-12 4zM52 58l11 2-2 11-11-2z', fill: '#F3B9C6'},
      { path: 'M58 8l6 2-10 34-5-2z', fill: '#FF6048'}]},
  bus: {
    background: '#7FA7DE', shapes: [
      { path: 'M8 36q0-8 8-8h58q8 0 12 14l5 10v20H8z', fill: '#F5C518'},
      { path: 'M16 35h15v13H16zM36 35h15v13H36zM56 35h15l7 13H56z', fill: '#E6F2FF'},
      { path: 'M8 54h83v3H8zM28 62a10 10 0 1 0 .1 0zM72 62a10 10 0 1 0 .1 0z', fill: '#14110F'},
      { path: 'M0 84h100v16H0z', fill: '#4A5568'}]},
  rain: {
    background: '#5D7F8C', shapes: [
      { path: 'M0 58L50 30l50 28v14H0z', fill: '#D3DEE1'},
      { path: 'M12 72h76v28H12z', fill: '#FF6048'},
      { path: 'M16 8l-5 14h5zM42 4l-5 14h5zM70 8l-5 14h5zM92 20l-5 14h5zM20 30l-4 12h4z', fill: '#FFFFFF'},
      { path: 'M42 78h16v22H42z', fill: '#14110F'}]},
  heart: {
    background: '#F6C9C0', shapes: [
      { path: 'M50 86C6 58 12 24 34 24c10 0 16 8 16 13 0-5 6-13 16-13 22 0 28 34-16 62z', fill: '#FF6048'},
      { path: 'M18 47h64l-3 7H21z', fill: '#14110F'},
      { path: 'M24 59h52l-5 7H29z', fill: '#FFFFFF'}]},
} satisfies Record<string, Drawing>;

export const faces = {
  kemi: {
    background: '#F6C9C0', shapes: [
      { path: 'M50 6a31 31 0 1 0 .1 0z', fill: '#1E1210'},
      { path: 'M14 100q4-28 36-28t36 28z', fill: '#FF6048'},
      { path: 'M50 24a17 20 0 1 0 .1 0zM43 58v18h14V58z', fill: '#8A4B2A'},
      { path: 'M31 50a4 4 0 1 0 .1 0zM69 50a4 4 0 1 0 .1 0z', fill: '#F2B84B'}]},
  obi: {
    background: '#F2B84B', shapes: [
      { path: 'M32 26h36v22H32z', fill: '#1E1210'},
      { path: 'M12 100q4-28 38-28t38 28z', fill: '#3A1D4A'},
      { path: 'M50 24a17 20 0 1 0 .1 0zM43 58v18h14V58z', fill: '#5B2E1C'},
      { path: 'M28 28q22-26 44 0z', fill: '#FF6048'}]},
  harm: {
    background: '#B9592B', shapes: [
      { path: 'M28 14h44v34H28z', fill: '#FFF4DD'},
      { path: 'M10 100q4-28 40-28t40 28z', fill: '#FFF4DD'},
      { path: 'M50 24a17 20 0 1 0 .1 0zM43 58v18h14V58z', fill: '#4A2416'},
      { path: 'M33 38h14v9H33zM53 38h14v9H53zM47 40h6v3h-6z', fill: '#14110F'}]},
  night: {
    background: '#7FA7DE', shapes: [
      { path: 'M32 20a18 18 0 1 0 .1 0zM68 24a18 18 0 1 0 .1 0z', fill: '#1E1210'},
      { path: 'M2 100q2-26 30-26t30 26zM40 100q2-24 28-24t28 24z', fill: '#F5C518'},
      { path: 'M32 28a12 15 0 1 0 .1 0zM68 32a12 15 0 1 0 .1 0zM27 54v22h10V54zM63 58v20h10V58z', fill: '#7A4024'}]},
  ebube: {
    background: '#A9D8CC', shapes: [
      { path: 'M28 40q0-28 22-28t22 28v42H28z', fill: '#1E1210'},
      { path: 'M14 100q4-28 36-28t36 28z', fill: '#1B3FD6'},
      { path: 'M50 24a17 20 0 1 0 .1 0zM43 58v18h14V58z', fill: '#6B3A22'},
      { path: 'M33 30q17-14 34 0-17-5-34 0z', fill: '#F2B84B'}]},
} satisfies Record<string, Drawing>;

/** Sample songs and artists point at a drawing with an address like "sample:covers/rice". */
export function findDrawing(url: string): Drawing | undefined {
  const [group, name] = url.replace('sample:', '').split('/');
  return (group === 'covers' ? (covers as Record<string, Drawing>) : (faces as Record<string, Drawing>))[name];
}
