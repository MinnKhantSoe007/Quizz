import { usePulse } from './usePulse';
import { useReduceMotion } from './useReduceMotion';

/**
 * useFloat — a gentle, looping up-and-down drift. Stays still with Reduce Motion on.
 * Returns a style for an Animated component.
 */
export function useFloat({ distance = 10, duration = 2000 } = {}) {
  const reduceMotion = useReduceMotion();
  // usePulse rests at 1 when disabled, which is the element's normal position.
  const value = usePulse({ enabled: reduceMotion === false, duration, min: 0 });

  return {
    transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [-distance, 0] }) }],
  };
}
