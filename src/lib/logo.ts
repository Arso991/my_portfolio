// The "Arsène" logo: six cartoon letters whose accent is a mouse pointer.
// One drawing for the header, the back of the 3D devices and the icons.

const LETTERS = [
  "M18.7 126.2Q18.4 122.8 27.6 80.6Q36.8 38.4 38.1 32.0Q38.7 30.0 49.4 27.2Q60.1 24.3 72.5 22.5Q84.9 20.8 86.6 24.9Q121.6 110.9 121.7 112.3Q121.8 113.8 120.2 115.4Q116.5 119.1 104.6 120.7Q79.2 124.2 78.1 118.3L76.3 109.1L62.5 111.1L62.5 119.2Q62.6 123.4 58.6 125.6Q54.7 127.7 44.1 129.3Q33.5 130.9 26.2 130.1Q18.9 129.2 18.7 126.2ZM70.9 82.5L66.5 57.1L63.3 57.5L63.2 83.6Z",
  "M151.2 79.0L148.7 114.2Q148.6 115.5 141.8 116.0Q134.9 116.6 127.7 116.3Q120.4 116.1 118.3 115.4Q116.2 114.7 116.3 113.1L120.4 53.7Q120.6 51.5 127.4 49.0Q134.3 46.6 142.2 46.8Q150.0 47.1 150.7 51.5L151.5 57.1L152.3 57.1Q154.3 52.6 160.9 49.7Q167.5 46.8 173.9 47.1Q180.2 47.5 182.7 49.6Q185.1 51.8 184.9 55.0Q184.7 58.2 183.8 63.1Q183.0 68.0 180.8 73.7Q178.5 79.3 175.5 79.2Q174.3 79.1 168.0 77.0Q161.8 74.9 157.7 74.7Q153.5 74.5 152.4 75.7Q151.3 76.9 151.2 79.0Z",
  "M219.1 122.9Q199.6 124.7 190.2 121.8Q185.4 120.3 185.3 118.4Q184.8 113.6 187.1 106.8Q189.3 100.1 191.5 99.9Q192.6 99.8 199.6 101.7Q206.6 103.6 211.3 103.2Q215.9 102.8 217.3 102.1Q218.7 101.4 218.6 99.7Q218.4 98.0 216.0 97.2Q213.6 96.4 210.0 96.4Q206.4 96.3 202.3 95.6Q198.1 95.0 194.5 93.7Q190.8 92.4 188.1 88.8Q185.4 85.2 185.0 80.8Q184.7 76.4 184.7 74.2Q184.8 72.0 186.1 67.9Q187.5 63.8 190.4 61.0Q193.3 58.2 199.6 55.6Q206.0 53.0 214.1 52.3Q222.2 51.6 227.7 51.7Q233.2 51.8 236.4 52.3Q239.6 52.9 241.7 53.8Q245.2 55.3 245.4 57.5Q245.8 62.0 243.1 68.3Q240.3 74.5 238.4 74.7Q236.4 74.8 229.8 73.3Q223.1 71.8 220.1 72.0Q215.1 72.4 215.4 75.3Q215.5 77.0 219.0 77.6Q222.4 78.2 227.2 78.8Q232.0 79.3 236.9 80.7Q241.8 82.0 245.5 86.2Q249.3 90.5 249.9 97.3Q251.9 120.4 219.1 122.9Z",
  "M281.6 91.2Q281.2 98.9 288.5 99.5Q292.8 99.9 299.8 97.6Q306.8 95.3 307.1 95.4Q309.4 95.6 312.7 102.6Q316.0 109.7 315.8 112.9Q315.5 117.4 306.0 118.9Q296.4 120.4 287.4 119.6Q278.4 118.9 272.4 117.0Q266.4 115.1 262.7 112.6Q259.0 110.1 256.3 106.8Q253.6 103.4 252.3 100.4Q251.0 97.4 250.4 93.8Q249.5 88.5 249.8 83.0Q250.9 61.6 262.5 54.3Q268.3 50.6 275.2 49.5Q282.1 48.4 291.4 49.2Q321.2 51.9 320.2 72.6Q319.0 94.6 285.5 91.6ZM282.3 74.0L281.9 81.8Q285.3 82.1 287.6 79.6Q290.0 77.0 290.2 73.2Q290.5 66.1 286.9 65.8Q282.8 65.4 282.3 74.0Z",
  "M395.4 86.1L397.3 123.9Q397.4 125.3 390.5 126.0Q383.5 126.7 376.1 126.7Q368.7 126.6 366.5 125.9Q364.3 125.2 364.3 123.6L362.2 84.6Q361.9 79.0 361.4 77.3Q360.9 75.6 360.4 74.2Q359.5 71.9 357.3 71.9Q353.8 71.9 354.0 75.2L356.5 123.6Q356.6 125.0 349.7 125.7Q342.8 126.5 335.4 126.5Q328.0 126.6 325.8 125.9Q323.5 125.2 323.4 123.6L320.3 63.1Q320.1 60.5 327.1 57.9Q334.0 55.3 341.8 55.3Q349.7 55.3 350.9 59.8L352.3 65.2L353.1 65.2Q356.3 58.1 364.9 55.3Q368.3 54.2 372.6 54.3Q385.0 54.4 389.8 61.9Q394.5 69.4 395.4 86.1Z",
  "M434.9 95.7Q433.9 104.6 442.4 105.4Q447.3 106.0 455.5 103.4Q463.8 100.9 464.2 101.0Q466.8 101.3 470.2 109.5Q473.6 117.7 473.2 121.3Q472.6 126.6 461.5 128.2Q450.3 129.8 439.9 128.7Q429.5 127.6 422.6 124.8Q415.8 121.9 411.6 118.7Q407.5 115.4 404.5 111.2Q401.6 107.0 400.3 103.4Q399.0 99.8 398.5 95.6Q397.7 89.4 398.4 83.1Q401.0 58.5 414.9 51.3Q421.8 47.7 429.9 47.1Q438.0 46.1 448.8 47.2Q483.2 50.8 480.7 74.8Q478.0 100.2 439.4 96.2ZM436.7 75.8L435.7 84.8Q439.7 85.2 442.5 82.3Q445.4 79.5 445.9 75.0Q446.7 66.8 442.5 66.4Q437.7 65.9 436.7 75.8Z",
];
const cursorAt = (x: number, y: number, scale: number) =>
  `<path id="ID-cu" d="M0 0L0 39L9.6 30.4L16.4 45.6L24.6 42L17.8 27.2L30.6 26.4Z" transform="translate(${x} ${y}) rotate(-8) scale(${scale})"/>`;

export interface LogoColors {
  fill: string;
  dark: string;
  light: string;
  edge: string;
  cursor: string;
}

/** SVG source of the logo. Colours can be CSS variables; `id` keeps two logos on one page apart. */
export const logoSvg = (colors: LogoColors, id = "logo", attributes = "") =>
  draw(LETTERS, cursorAt(251.4, -1.6, 1.22), "0 -27 499 189", colors, id, attributes);

/** The "A" and the pointer, larger, on a square: browser tab and home screen. */
export const iconSvg = (colors: LogoColors) =>
  draw(LETTERS.slice(0, 1), cursorAt(86, 70, 1.5), "0 4 160 160", colors, "icon", "");

function draw(
  shapes: string[],
  pointerShape: string,
  viewBox: string,
  { fill, dark, light, edge, cursor }: LogoColors,
  id: string,
  attributes: string,
): string {
  const shape = (part: string, more = "") => `<use href="#ID-${part}"${more}/>`;
  const every = shapes.map((_, i) => shape(`l${i}`)).join("") + shape("cu");
  const round = 'stroke-linejoin="round"';

  const defs = shapes.map(
    (d, i) =>
      `<path id="ID-l${i}" d="${d}"/>` +
      `<mask id="ID-m${i}">${shape(`l${i}`, ' fill="#fff" stroke="#000" stroke-width="13"')}</mask>` +
      `<mask id="ID-k${i}">${shape(`l${i}`, ' fill="#fff"')}${shape(`l${i}`, ' transform="translate(-1.5 -7)"')}</mask>`,
  ).join("");

  // The whole word, thickened and repeated downwards: white rim first, then the dark edge.
  const block = (color: string, width: number, y: number) =>
    `<g style="fill:${color};stroke:${color}" stroke-width="${width}" ${round} transform="translate(0 ${y})">${every}</g>`;
  const depth = [0, 5, 10].map((y) => block("#fff", 28, y)).join("") + [10, 7, 4, 0].map((y) => block(edge, 15, y)).join("");

  const letters = shapes.map((_, i) => {
    const l = `l${i}`;
    return (
      `<g class="lt" style="--i:${i}">` +
      shape(l, ` style="fill:${edge};stroke:${edge}" stroke-width="9" ${round}`) +
      shape(l, ` style="fill:${fill}"`) +
      `<g mask="url(#ID-m${i})">${shape(l, ` style="fill:${light}"`)}</g>` +
      `<g mask="url(#ID-m${i})" transform="translate(3.6 4.4)">${shape(l, ` style="fill:${fill}"`)}</g>` +
      `<g mask="url(#ID-k${i})">${shape(l, ` style="fill:${dark}"`)}</g>` +
      `</g>`
    );
  }).join("");

  const pointer = shape("cu", ` class="cur" style="fill:${cursor};stroke:${edge}" stroke-width="9" ${round} paint-order="stroke"`);
  const body = `<defs>${defs}${pointerShape}</defs>${depth}${letters}${pointer}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${attributes}>${body}</svg>`.replaceAll("ID-", `${id}-`);
}
