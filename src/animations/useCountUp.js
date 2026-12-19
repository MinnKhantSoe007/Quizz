import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { useReduceMotion } from './useReduceMotion';

/**
 * useCountUp — a whole number that climbs from 0 to `target` after `delay` ms.
 * With Reduce Motion on, it is `target` straight away.
 */
export function useCountUp(target, { duration = 900, delay = 0 } = {}) {
  const [value] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState(0);
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion !== false) return undefined;

    value.setValue(0);
    const listener = value.addListener(({ value: current }) => setShown(Math.round(current)));
    const animation = Animated.timing(value, {
      toValue: target,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // the number is rendered by React, so JavaScript needs every value
    });
    animation.start();
    return () => {
      animation.stop();
      value.removeListener(listener);
    };
  }, [target, duration, delay, reduceMotion, value]);

  return reduceMotion ? target : shown;
}
