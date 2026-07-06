import { readText, writeText } from '@/storage/asyncStorage';
import { STORAGE_KEYS } from '@/storage/keys';

export const onboardingService = {
  async isComplete(): Promise<boolean> {
    return (await readText(STORAGE_KEYS.onboardingComplete)) === 'true';
  },

  async complete(): Promise<void> {
    await writeText(STORAGE_KEYS.onboardingComplete, 'true');
  },
};
