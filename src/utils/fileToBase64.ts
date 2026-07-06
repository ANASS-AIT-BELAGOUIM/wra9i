import { Platform } from 'react-native';

export const getBase64URI = async (uri: string, mimeType: string = 'application/pdf'): Promise<string> => {
  if (Platform.OS === 'web') {
    return new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function() {
        const reader = new FileReader();
        reader.onloadend = function() {
          resolve(reader.result as string);
        }
        reader.onerror = reject;
        reader.readAsDataURL(xhr.response);
      };
      xhr.onerror = reject;
      xhr.open('GET', uri);
      xhr.responseType = 'blob';
      xhr.send();
    });
  } else {
    // For Native, we can also use fetch to get the blob, then read it.
    // This avoids needing expo-file-system base64 encoding directly if it's tricky,
    // but fetch works fine for local file URIs in React Native.
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = function() {
        resolve(reader.result as string);
      }
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
};
