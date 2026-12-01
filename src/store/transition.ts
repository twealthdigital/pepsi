import { makeMutable } from 'react-native-reanimated';

/**
 * 0..1 progress of the auth page being pulled off to the right after a successful sign in.
 * The sign in button arrow, the auth page and the home page all read this one value so they move as one.
 */
export const authExit = makeMutable(0);
