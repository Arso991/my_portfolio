import { act, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import type { ProjectId, View } from "../../src/data/projects";
import { useLanguage } from "../../src/hooks/useLanguage";
import { useTheme } from "../../src/hooks/useTheme";
import { setOnScreen } from "../support/intersection";
import { renderPage } from "../support/render";
import { loadSite } from "../../src/scene/assets";
import { createScene, type SceneHandle, type SceneOptions } from "../../src/scene/engine";
import { SceneCanvas } from "../../src/scene/SceneCanvas";

vi.mock("../../src/scene/engine", () => ({ createScene: vi.fn() }));
vi.mock("../../src/scene/assets", () => ({ loadSite: vi.fn(async () => ({})) }));

const create = vi.mocked(createScene);
const on = { state: vi.fn(), error: vi.fn(), back: vi.fn() };
const page = {} as { setTheme: (theme: "dark" | "light") => void; setLanguage: (language: "fr" | "en") => void };
let scene: { [K in keyof SceneHandle]: ReturnType<typeof vi.fn> };

beforeEach(() => {
  scene = { showProject: vi.fn(async () => {}), setView: vi.fn(), refresh: vi.fn(), destroy: vi.fn() };
  create.mockReset().mockResolvedValue(scene as unknown as SceneHandle);
  vi.mocked(loadSite).mockClear();
  Object.values(on).forEach((spy) => spy.mockReset());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

function Page({ project = "tuk", attempt = 0, view = "desktop" }: { project?: ProjectId; attempt?: number; view?: View }) {
  const slot = useRef<HTMLDivElement>(null);
  const method = useRef<HTMLElement>(null);
  const projects = useRef<HTMLElement>(null);
  const { setTheme } = useTheme();
  const { setLanguage } = useLanguage();
  Object.assign(page, { setTheme, setLanguage });
  return (
    <>
      <SceneCanvas
        slots={{ hero: slot, method: slot, projects: slot }}
        method={method}
        projects={projects}
        project={project}
        attempt={attempt}
        view={view}
        onState={on.state}
        onProjectError={on.error}
        onBackTo={on.back}
      />
      <section ref={method}>
        <div ref={slot} />
      </section>
      <section ref={projects} data-testid="projects" />
    </>
  );
}

/** Ready, and in use: "ready" is said an instant before the page passes its project to the scene. */
const ready = () =>
  waitFor(() => {
    expect(on.state).toHaveBeenLastCalledWith("ready");
    expect(scene.showProject).toHaveBeenCalled();
  });

test("la 3D démarre après la page et le dit", async () => {
  const { container } = renderPage(<Page />);
  expect(create).not.toHaveBeenCalled();
  await ready();
  const options = create.mock.calls[0][0];
  expect(options.canvas).toBe(container.querySelector("canvas"));
  expect(options.labels.map((label) => label.textContent)).toEqual([
    "Textes et fonctions",
    "Design",
    "Plan",
    "Fondations",
  ]);
});

test("un échec laisse la place aux images", async () => {
  create.mockRejectedValue(new Error("no WebGL"));
  renderPage(<Page />);
  await waitFor(() => expect(on.state).toHaveBeenLastCalledWith("failed"));
});

test("après dix secondes d'attente, les images prennent la place, et la 3D en retard est jetée", async () => {
  vi.useFakeTimers();
  let arrive: (scene: SceneHandle) => void = () => {};
  create.mockReturnValue(new Promise((resolve) => (arrive = resolve)));
  renderPage(<Page />);
  await act(() => vi.advanceTimersByTimeAsync(9000));
  expect(on.state).not.toHaveBeenCalledWith("failed");
  await act(() => vi.advanceTimersByTimeAsync(2000));
  expect(on.state).toHaveBeenLastCalledWith("failed");
  await act(async () => arrive(scene as unknown as SceneHandle));
  expect(scene.destroy).toHaveBeenCalled();
  expect(on.state).not.toHaveBeenCalledWith("ready");
  vi.useRealTimers();
});

test("ouvert dans un onglet en arrière-plan, le site attend d'être regardé avant de compter", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  let paint: FrameRequestCallback = () => {}; // browsers paint nothing while the tab is hidden
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    paint = callback;
    return 1;
  });
  renderPage(<Page />);
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(on.state).not.toHaveBeenCalledWith("failed");
  await act(async () => {
    paint(0);
    await vi.advanceTimersByTimeAsync(100);
  });
  expect(on.state).toHaveBeenLastCalledWith("ready");
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("si la carte graphique lâche en route, les images reviennent", async () => {
  renderPage(<Page />);
  await ready();
  act(() => (create.mock.calls[0][0] as SceneOptions).onLost());
  expect(on.state).toHaveBeenLastCalledWith("failed");
  expect(scene.destroy).toHaveBeenCalledTimes(1);
});

test("un projet qui n'arrive pas est signalé, et recliquer relance", async () => {
  const { rerender } = renderPage(<Page />);
  await ready();
  scene.showProject.mockRejectedValueOnce(new Error("offline"));
  rerender(<Page project="calen" attempt={1} />);
  await waitFor(() => expect(on.error).toHaveBeenLastCalledWith("calen"));
  const calls = scene.showProject.mock.calls.length;
  rerender(<Page project="calen" attempt={2} />);
  await waitFor(() => expect(on.error).toHaveBeenLastCalledWith(null));
  expect(scene.showProject.mock.calls.length).toBe(calls + 1);
});

test("clics rapides : l'échec d'un projet déjà quitté ne dérange pas le suivant", async () => {
  const { rerender } = renderPage(<Page />);
  await ready();
  let fail = () => {};
  scene.showProject.mockReturnValueOnce(new Promise((_, reject) => (fail = () => reject(new Error("late")))));
  rerender(<Page project="calen" attempt={1} />);
  rerender(<Page project="whats" attempt={2} />);
  await act(async () => fail());
  expect(scene.showProject).toHaveBeenLastCalledWith("whats");
  expect(on.error).not.toHaveBeenCalledWith("calen");
});

test("la vue, le thème et la langue sont transmis", async () => {
  const { rerender } = renderPage(<Page />);
  await ready();
  rerender(<Page view="exploded" />);
  expect(scene.setView).toHaveBeenLastCalledWith("exploded");
  scene.refresh.mockClear();
  act(() => page.setTheme("dark"));
  expect(scene.refresh).toHaveBeenCalledTimes(1);
  act(() => page.setLanguage("en"));
  expect(scene.refresh).toHaveBeenCalledTimes(2);
});

test("les autres projets se chargent à l'approche de leur section", async () => {
  const { getByTestId } = renderPage(<Page />);
  await ready();
  expect(loadSite).not.toHaveBeenCalled();
  setOnScreen(getByTestId("projects"), true);
  await waitFor(() => expect(vi.mocked(loadSite).mock.calls.map(([id]) => id)).toContain("esper"));
});

test("en quittant la page, la 3D s'arrête", async () => {
  const { unmount } = renderPage(<Page />);
  await ready();
  unmount();
  expect(scene.destroy).toHaveBeenCalledTimes(1);
});

test("la 3D démarre avec le projet déjà choisi, et sait revenir au dernier qui s'affichait", async () => {
  renderPage(<Page project="calen" />);
  await ready();
  const options = create.mock.calls[0][0] as SceneOptions;
  expect(options.project).toBe("calen");
  options.onBackTo("tuk");
  expect(on.back).toHaveBeenCalledWith("tuk");
});
