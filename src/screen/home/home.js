import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ImageResource } from '../../resource/imageResource';
import AppButton from '../../components/AppButton';
import { useEntrance } from '../../animations';
import { useStyles } from './style';

export default function Home({ navigation }) {
  const styles = useStyles();
  // Parts, in order: text, then each button.
  const entrance = useEntrance(3);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <View style={styles.illustrationWrapper}>
          <Image
            source={ImageResource.logo.home_logo}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        <Animated.View style={[styles.textBlock, entrance.slideUp(0)]}>
          <Text style={styles.headline}>Welcome To Quiz App!</Text>
          <Text style={styles.subheadline}>
            Create and play quizzes whenever and wherever you want
          </Text>
        </Animated.View>

        <View style={styles.buttonBlock}>
          <Animated.View style={entrance.slideUp(1)}>
            <AppButton
              label="Add Quiz"
              onPress={() => navigation.navigate('Auth')}
              variant="filled"
            />
          </Animated.View>

          <View style={styles.btnSpacer} />

          <Animated.View style={entrance.slideUp(2)}>
            <AppButton
              label="Let's Play"
              onPress={() => navigation.navigate('StudentAuth')}
              variant="filled"
            />
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
