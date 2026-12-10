import { DialogPosition } from '@ecdlink/ui';
import * as React from 'react';
import { DialogModal } from './dialog';

export interface DialogModalOptions {
  render: (onSubmit: () => void, onCancel: () => void) => React.ReactNode;
  position?: DialogPosition;
  color?: string;
  transitionClassName?: string;
  blocking?: boolean;
}

interface DialogState extends DialogModalOptions {
  id: number; // to force new object identity only when really needed
}

const DialogServiceContext = React.createContext<
  (options: DialogModalOptions) => void
>(() => {
  throw new Error('Please ensure you register the dialog provider!');
});

export const useDialog = () => React.useContext(DialogServiceContext);

let nextId = 0;

export const DialogServiceProvider: React.FC<
  React.PropsWithChildren<{ children: React.ReactNode }>
> = ({ children }) => {
  const [dialogState, setDialogState] = React.useState<DialogState | null>(
    null
  );

  // Stable callbacks – these never change identity
  const handleSubmit = React.useCallback(() => {
    setDialogState(null);
  }, []);

  const handleClose = React.useCallback(() => {
    setDialogState((current) => {
      if (current?.blocking) return current;
      return null;
    });
  }, []);

  const openConfirmation = React.useCallback((options: DialogModalOptions) => {
    setDialogState({
      ...options,
      id: ++nextId, // ensures new object reference
    });
  }, []);

  // Memoize the entire modal to prevent unnecessary re-renders
  const modal = React.useMemo(() => {
    if (!dialogState) return null;

    return (
      <DialogModal
        open={true} // always true when dialogState exists
        onSubmit={handleSubmit}
        onClose={handleClose}
        {...dialogState}
      />
    );
  }, [dialogState, handleSubmit, handleClose]);

  return (
    <DialogServiceContext.Provider value={openConfirmation}>
      {children}
      {modal}
    </DialogServiceContext.Provider>
  );
};
