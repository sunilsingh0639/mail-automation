import { useEffect } from 'react';

let activeLocks = 0;
let previousBodyOverflow = '';
let previousMainOverflow = '';
let scrollableMain: HTMLElement | null = null;

export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;

    if (activeLocks === 0) {
      previousBodyOverflow = document.body.style.overflow;
      scrollableMain = document.querySelector('main');
      previousMainOverflow = scrollableMain?.style.overflowY ?? '';
      document.body.style.overflow = 'hidden';
      if (scrollableMain) scrollableMain.style.overflowY = 'hidden';
    }
    activeLocks++;

    return () => {
      activeLocks--;
      if (activeLocks === 0) {
        document.body.style.overflow = previousBodyOverflow;
        if (scrollableMain) scrollableMain.style.overflowY = previousMainOverflow;
        scrollableMain = null;
      }
    };
  }, [active]);
}
