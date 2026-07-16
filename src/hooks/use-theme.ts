import { Colors } from "@/constants/theme";
import { useSettings } from "@/contexts/settings-context";

export function useTheme() {
  const { resolvedScheme } = useSettings();
  return Colors[resolvedScheme];
}
