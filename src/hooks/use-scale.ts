import { TEXT_SCALE, useSettings } from "@/contexts/settings-context";

export function useScale() {
  const { textSize } = useSettings();
  const factor = TEXT_SCALE[textSize];
  return (size: number) => Math.round(size * factor);
}