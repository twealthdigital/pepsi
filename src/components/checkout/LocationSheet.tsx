import { memo } from 'react';
import { RaiseSheet } from '../ui/RaiseSheet';
import { LocationPicker } from './LocationPicker';

type Props = { visible: boolean; onClose: () => void };

/** The location picker raised from the bottom of the home screen. */
export const LocationSheet = memo(function LocationSheet({ visible, onClose }: Props) {
  return (
    <RaiseSheet visible={visible} onClose={onClose} asModal>
      <LocationPicker onClose={onClose} onConfirm={onClose} />
    </RaiseSheet>
  );
});
