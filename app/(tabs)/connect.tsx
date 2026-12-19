import { Redirect } from 'expo-router';

/**
 * Only reserves the middle slot of the bottom bar for the Connect button, which is drawn by
 * ConnectMenu. A link straight here goes home.
 */
export default function ConnectSlot() {
  return <Redirect href="/" />;
}
