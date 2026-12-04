import NavigationStack from './src/navigation/navigation';
import { useEffect, useState } from 'react';
import { applySavedTheme } from './src/theme/themePreference';
import { useFonts } from 'expo-font';
import { Font } from './src/resource/fonts';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Music } from './src/resource/music';
import * as SplashScreen from 'expo-splash-screen';

// The in-app splash hides it once its logo is drawn.
SplashScreen.preventAutoHideAsync();

export default function App() {

    const [isFontLoaded] = useFonts(Font);
    const soundPlayer = useAudioPlayer(Music.music.music);
    const soundStatus = useAudioPlayerStatus(soundPlayer);
    const [isThemeReady, setThemeReady] = useState(false);

    useEffect(() => {
        applySavedTheme()
            .catch((error) => console.log('Error loading theme:', error))
            .finally(() => setThemeReady(true));
    }, []);

    if (!isFontLoaded || !isThemeReady) {
        return null
    };

    if (!soundStatus.isLoaded) {
        return null
    };

    return (
        <NavigationStack />
    );
}

