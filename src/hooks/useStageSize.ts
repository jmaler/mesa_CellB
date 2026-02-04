import { useState, useEffect, RefObject } from 'react';

export function useStageSize(containerRef: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 900, height: 675 });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setSize({
          width: rect.width || 900,
          height: rect.height || 675,
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [containerRef]);

  return size;
}
