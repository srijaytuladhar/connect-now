import { router } from 'expo-router';

/** Goes back, or home when there is nothing to go back to (for example after a reload). */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
