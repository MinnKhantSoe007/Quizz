import React from 'react';
import { Animated } from 'react-native';
import { useCountUp, useEntrance } from '../../animations';
import { ImageResource } from '../../resource/imageResource';
import { useStyles } from './style';
import { isPass } from '../../utils/format';

const STAGGER = 220;

/** The score popup's content: the picture pops in, then the verdict, then the score counts up. */
export default function ResultSummary({ score, total, passScore }) {
  const styles = useStyles();
  const passed = isPass(score, total, passScore);
  // Parts, in order: picture, verdict, score.
  const entrance = useEntrance(3, { stagger: STAGGER });
  const shownScore = useCountUp(score, { delay: STAGGER * 2 });

  return (
    <>
      <Animated.Image
        source={passed ? ImageResource.logo.congraz_logo : ImageResource.logo.loose_logo}
        style={[styles.img_congraz, entrance.zoom(0, 0.3)]}
        resizeMode="contain"
      />
      <Animated.Text style={[styles.result_text, entrance.slideUp(1, 20)]}>
        {passed ? 'Congratulations' : 'You Lose'}
      </Animated.Text>
      <Animated.Text
        style={[styles.scoreText(passed), entrance.slideUp(2, 20)]}
        // Screen readers get the final score, not the numbers on the way there.
        accessibilityLabel={`Score ${score} out of ${total}`}
      >
        {shownScore} / {total}
      </Animated.Text>
    </>
  );
}
