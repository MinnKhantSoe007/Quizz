import { useCallback, useState } from 'react';
import { Animated } from 'react-native';
import { useReduceMotion } from './useReduceMotion';

const OFFSETS = [10, -10, 8, -8, 4, 0];

/**
 * useShake — a short side-to-side shake for the parts of a form that have a mistake.
 * Does nothing with Reduce Motion on, so keep showing a written error too.
 *
 *   const shaker = useShake();
 *   <Animated.View style={shaker.style('email')}>…</Animated.View>
 *   shaker.shake('email', 'password');
 */
export function useShake() {
  const [values] = useState(() => new Map());
  const reduceMotion = useReduceMotion();

  const valueFor = useCallback(
    (key) => {
      if (!values.has(key)) values.set(key, new Animated.Value(0));
      return values.get(key);
    },
    [values]
  );

  const shake = useCallback(
    (...keys) => {
      if (reduceMotion) return;
      keys.forEach((key) =>
        Animated.sequence(
          OFFSETS.map((toValue) => Animated.timing(valueFor(key), { toValue, duration: 50, useNativeDriver: true }))
        ).start()
      );
    },
    [reduceMotion, valueFor]
  );

  return { shake, style: (key) => ({ transform: [{ translateX: valueFor(key) }] }) };
}
