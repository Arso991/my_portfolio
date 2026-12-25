import { logoSvg } from "../lib/logo";

const svg = logoSvg(
  {
    fill: "var(--acc)",
    dark: "var(--acc-d)",
    light: "var(--acc-l)",
    edge: "var(--night)",
    cursor: "var(--pop)",
  },
  "logo",
  'aria-hidden="true"',
);

export function Logo() {
  return <span className="logo" dangerouslySetInnerHTML={{ __html: svg }} />;
}
