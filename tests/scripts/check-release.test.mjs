import { expect, it } from "vitest";
import { findProblems } from "../../scripts/check-release.mjs";

const ready = {
  email: "arsene@mail.test",
  url: "https://arsene.test",
  settings: { VITE_EMAILJS_SERVICE_ID: "a", VITE_EMAILJS_TEMPLATE_ID: "b", VITE_EMAILJS_PUBLIC_KEY: "c" },
  files: { "index.html": '<a href="#contact">', "app.js": 'e="par exemple nom@exemple.com.",f="for example name@example.com."' },
};

it("lets a finished site through", () => expect(findProblems(ready)).toEqual([]));

it.each([
  ["no contact address", { email: null }, "CONTACT_EMAIL"],
  ["no site address", { url: null }, "SITE_URL"],
  ["a site address that is not a full https address", { url: "arsene.test" }, "SITE_URL"],
  ["a missing form setting", { settings: { ...ready.settings, VITE_EMAILJS_PUBLIC_KEY: "" } }, "VITE_EMAILJS_PUBLIC_KEY"],
  ["no build", { files: {} }, "npm run build"],
  ["the name of the old template", { files: { "app.js": "Bonjour, Pedro" } }, "app.js : « Pedro »"],
  ["an invented site address", { files: { "index.html": "https://exemple.com/og.jpg" } }, "index.html : « exemple.com »"],
  ["an invented contact address", { files: { "app.js": "mailto:contact@exemple.com" } }, "app.js : « exemple.com »"],
  ["a link to nowhere in the page", { files: { "index.html": '<a href="#">' } }, "index.html : « href=\"#\" »"],
  ["a link to nowhere in React", { files: { "app.js": '{href:"#",children' } }, "app.js : « href=\"#\" »"],
])("stops at %s", (_, change, message) => {
  const problems = findProblems({ ...ready, ...change });
  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain(message);
});
