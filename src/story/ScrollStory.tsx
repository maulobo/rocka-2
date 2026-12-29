import { useLanguage } from "../context/useLanguage";
import StepText from "./StepText";
import StoryStage from "./StoryStage";
import { STEPS, landedCount, nightAt } from "./timeline";

/** La historia de una pileta, del plano a la flota. */
export default function ScrollStory() {
  const { storyLabel } = useLanguage().copy.home;
  return (
    <StoryStage
      label={storyLabel}
      steps={STEPS}
      Text={StepText}
      count={landedCount}
      load={async (canvas, options) => (await import("../scene/TankScene")).createTankScene(canvas, options)}
      onShow={(p, stage) => stage.style.setProperty("--night", `${nightAt(p) * 100}%`)}
      className="h-[820lvh]"
      background={{
        animated: "bg-[color-mix(in_srgb-linear,var(--color-noche)_var(--night,0%),var(--color-plano))]",
        still: (id) => (id === "flota" ? "bg-noche" : "bg-plano"),
      }}
    />
  );
}
