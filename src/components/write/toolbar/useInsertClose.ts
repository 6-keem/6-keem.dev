import { useRef } from 'react';

// Radix gives focus back to the trigger on close. After an insert it has to stay in the textarea.
export function useInsertClose() {
  const inserted = useRef(false);

  return {
    markInserted: () => {
      inserted.current = true;
    },
    onCloseAutoFocus: (e: Event) => {
      if (inserted.current) e.preventDefault();
      inserted.current = false;
    },
  };
}
