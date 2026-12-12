import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_PLACE, type Place } from '../content/checkout';

type LocationState = {
  place: Place;
  /** Free text hint for the rider, like "Opp. Chicken Republic". */
  landmark: string;
  setLocation: (place: Place, landmark: string) => void;
};

/** Where the bag is delivered. Saved on the device so the home bar, bag and checkout always agree. */
export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      place: DEFAULT_PLACE,
      landmark: '',
      setLocation: (place, landmark) => set({ place, landmark: landmark.trim() }),
    }),
    { name: 'pepsi-location', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
