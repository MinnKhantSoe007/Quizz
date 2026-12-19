import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

/**
 * useImagePicker — photo picker. Defaults to a square crop for profile pictures;
 * pass `options` to override. Tracks the most recently picked image's local uri.
 */
export function useImagePicker(options) {
  const [uri, setUri] = useState(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      ...options,
    });

    if (!result.canceled) {
      setUri(result.assets[0].uri);
    }

    return result;
  };

  return { uri, pickImage, clearImage: () => setUri(null) };
}
