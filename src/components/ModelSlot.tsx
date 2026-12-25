import type { Ref } from "react";
import { PROJECTS, projectFile, type ProjectId } from "../data/projects";
import { useLanguage } from "../hooks/useLanguage";

/** failed: no 3D on this device, flat images take over. */
export type SceneState = "loading" | "ready" | "failed";

interface ModelSlotProps {
  ref?: Ref<HTMLDivElement>;
  /** Describes the 3D model. The flat image has its own description: it shows something else. */
  label: string;
  project: ProjectId;
  state: SceneState;
  /** Said aloud when it appears: pass "" while all is well, so that screen readers watch the line. */
  error?: string;
}

/** The place kept for the 3D model. The model itself is drawn by the scene, on its own canvas. */
export function ModelSlot({ ref, label, project, state, error }: ModelSlotProps) {
  const { t } = useLanguage();
  const { name } = PROJECTS.find(({ id }) => id === project)!;

  return (
    <div className="slot" data-state={state} ref={ref}>
      {state === "failed" ? (
        <img
          className="flat"
          src={projectFile(project, "flat.webp")}
          alt={t("flatModel").replace("{name}", name)}
          width="2000"
          height="1250"
        />
      ) : (
        <span role="img" aria-label={label} />
      )}
      {error !== undefined && <p role="status">{error}</p>}
    </div>
  );
}
