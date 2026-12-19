import { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import { useReduceMotion } from './useReduceMotion';

/**
 * useEntrance — brings a screen's parts in one after another when it mounts.
 * With Reduce Motion on, they just appear.
 *
 * @param count    number of parts (fixed at mount)
 * @param stagger  delay between parts, in ms
 * @returns style builders, each taking a part's index. Use them on an Animated.View:
 *   const entrance = useEntrance(2);
 *   <Animated.View style={entrance.zoom(0)}>…</Animated.View>
 *   <Animated.View style={entrance.slideUp(1)}>…</Animated.View>
 */
export function useEntrance(count, { stagger = 140 } = {}) {
  const [parts] = useState(() => Array.from({ length: count }, () => new Animated.Value(0)));
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion === null) return undefined;
    if (reduceMotion) {
      parts.forEach((part) => part.setValue(1));
      return undefined;
    }

    const animation = Animated.stagger(
      stagger,
      parts.map((part) => Animated.spring(part, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }))
    );
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, parts, stagger]);

  const range = (index, from, to) => parts[index].interpolate({ inputRange: [0, 1], outputRange: [from, to] });

  return {
    /** Fades in while moving up. */
    slideUp: (index, distance = 32) => ({
      opacity: parts[index],
      transform: [{ translateY: range(index, distance, 0) }],
    }),
    /** Fades in while growing to full size. */
    zoom: (index, from = 0.8) => ({
      opacity: parts[index],
      transform: [{ scale: range(index, from, 1) }],
    }),
  };
}
