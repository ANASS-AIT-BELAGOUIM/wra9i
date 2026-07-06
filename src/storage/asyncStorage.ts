import AsyncStorage from '@react-native-async-storage/async-storage';

export async function readJson<T>(key: string, fallback: T): Promise<T> {
  const value = await AsyncStorage.getItem(key);
  if (!value) return fallback;

  try {
    return JSON.parse(value) as T;
  } catch {
    throw new Error('Les données enregistrées sont illisibles.');
  }
}

export async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function writeJsonEntries(
  entries: ReadonlyArray<readonly [string, unknown]>,
): Promise<void> {
  await AsyncStorage.multiSet(
    entries.map(([key, value]) => [key, JSON.stringify(value)]),
  );
}

export async function readText(key: string): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

export async function writeText(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(key, value);
}
