import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** useReduceMotion — the system's Reduce Motion setting: null until known, then true or false. */
export function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState(null);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((value) => active && setReduceMotion(value));
    return () => {
      active = false;
    };
  }, []);

  return reduceMotion;
}
