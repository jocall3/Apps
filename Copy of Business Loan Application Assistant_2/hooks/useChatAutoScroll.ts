
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';

export const useChatAutoScroll = <T extends HTMLElement,>(dependencies: any[]): React.RefObject<T> => {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, dependencies);
  return ref;
};
