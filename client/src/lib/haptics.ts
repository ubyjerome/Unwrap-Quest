import { useCallback } from "react";
import { useWebHaptics } from "web-haptics/react";
import type { HapticPattern, HapticPreset } from "web-haptics";

type HapticInput = number | string | HapticPattern | HapticPreset;

export function useHaptics() {
  const { trigger, isSupported } = useWebHaptics();

  const fire = useCallback(
    (input: HapticInput = "light") => {
      if (!isSupported) {
        return;
      }

      try {
        const result = trigger(input);
        if (result && typeof result.catch === "function") {
          result.catch(() => undefined);
        }
      } catch {
        // Vibration is best effort and must never break the interaction.
      }
    },
    [isSupported, trigger],
  );

  return { fire, isSupported };
}
