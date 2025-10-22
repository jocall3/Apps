import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
  },
});

export const useMermaid = (id: string, code: string) => {
  const ref = useRef<HTMLDivElement>(null);
  const zoom = useRef<d3.ZoomBehavior<HTMLDivElement, unknown> | null>(null);

  const resetZoom = useCallback(() => {
    if (!ref.current || !zoom.current) return;

    const container = d3.select(ref.current);
    const svgElement = container.select('svg').node();
    
    if (!svgElement || !(svgElement instanceof SVGSVGElement)) {
        return;
    }

    const parent = ref.current.parentElement;
    if (!parent) return;

    // Use parent's width for calculation as container might not be rendered yet
    const width = parent.clientWidth;
    const { height: svgHeight, width: svgWidth } = svgElement.getBBox();
    
    if(svgHeight === 0 || svgWidth === 0) return;

    const scale = Math.min(width / svgWidth, 1) * 0.95;
    const translateX = (width - svgWidth * scale) / 2;
    const translateY = 20;

    container.transition().duration(750).call(
        zoom.current.transform,
        d3.zoomIdentity.translate(translateX, translateY).scale(scale)
    );
  }, []);

  const initZoom = useCallback(() => {
    if (!ref.current) return;
    const container = d3.select(ref.current);
    const svg = container.select('svg');
    if (svg.empty()) return;

    // Remove any previous zoom behavior
    container.on('.zoom', null);

    zoom.current = d3.zoom<HTMLDivElement, unknown>().on('zoom', (event) => {
      svg.select('g').attr('transform', event.transform.toString());
    });

    container.call(zoom.current);
    resetZoom();
  }, [resetZoom]);

  useEffect(() => {
    if (ref.current && code) {
      mermaid.render(`${id}-svg`, code)
        .then(({ svg }) => {
          if (ref.current) {
            ref.current.innerHTML = svg;
            setTimeout(initZoom, 0);
          }
        })
        .catch(e => console.error("Mermaid render error:", e));
    }
  }, [code, id, initZoom]);

  return { ref, resetZoom };
};
