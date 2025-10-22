import React, { useRef, useEffect, useState, useCallback } from 'react';
import { UIObject, Tool, Point } from '../types';

const useSpacebar = () => {
    const [isPressed, setIsPressed] = useState(false);
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' && !isPressed) {
                e.preventDefault();
                setIsPressed(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                setIsPressed(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [isPressed]);
    return isPressed;
};

interface CanvasProps {
  objects: UIObject[];
  activeTool: Tool;
  selectedObjectId: string | null;
  setSelectedObjectId: (id: string | null) => void;
  onObjectDrawn: (object: Omit<UIObject, 'id' | 'code' | 'backgroundImage' | 'linkToPageId'>) => void;
  canvasContainerRef: React.RefObject<HTMLDivElement>;
  linkingObjectIds: string[];
  toggleLinkingObjectId: (id: string) => void;
}

const Canvas: React.FC<CanvasProps> = ({ objects, activeTool, selectedObjectId, setSelectedObjectId, onObjectDrawn, canvasContainerRef, linkingObjectIds, toggleLinkingObjectId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [startPoint, setStartPoint] = useState<Point>({ x: 0, y: 0 });
  const [currentPoint, setCurrentPoint] = useState<Point>({ x: 0, y: 0 });
  const [pencilPoints, setPencilPoints] = useState<Point[]>([]);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const lastTouchDistance = useRef<number | null>(null);

  const isSpacePressed = useSpacebar();
  const isPanning = isInteracting && (isSpacePressed || (window.TouchEvent && event instanceof TouchEvent && event.touches.length === 2)));

  const getCanvasCoordinates = useCallback((event: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const touch = 'touches' in event && event.touches?.[0];
    const clientX = touch ? touch.clientX : (event as MouseEvent).clientX;
    const clientY = touch ? touch.clientY : (event as MouseEvent).clientY;
    
    return {
      x: (clientX - rect.left - transform.x) / transform.scale,
      y: (clientY - rect.top - transform.y) / transform.scale,
    };
  }, [transform]);

  const drawObjects = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);
    
    objects.forEach(obj => {
      ctx.fillStyle = 'rgba(107, 114, 128, 0.1)';
      ctx.lineWidth = 1 / transform.scale;
      ctx.setLineDash([]);
      
      if (linkingObjectIds.includes(obj.id)) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2 / transform.scale;
      } else if (selectedObjectId === obj.id) {
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 2 / transform.scale;
      } else {
          ctx.strokeStyle = '#6b7280';
      }
      
      if(obj.generating) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
      }

      switch (obj.tool) {
        case Tool.RECTANGLE:
        case Tool.WIDGET:
          ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
          ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
          break;
        case Tool.ELLIPSE:
          ctx.beginPath();
          ctx.ellipse(obj.x + obj.width / 2, obj.y + obj.height / 2, obj.width / 2, obj.height / 2, 0, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
          break;
        case Tool.PENCIL:
          if(obj.points && obj.points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(obj.points[0].x, obj.points[0].y);
            obj.points.forEach(p => ctx.lineTo(p.x, p.y));
            ctx.stroke();
          }
          break;
      }
    });

    if (isDrawing) {
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5 / transform.scale;
      ctx.setLineDash([4 / transform.scale, 4 / transform.scale]);

      const width = currentPoint.x - startPoint.x;
      const height = currentPoint.y - startPoint.y;

      switch (activeTool) {
        case Tool.RECTANGLE:
        case Tool.WIDGET:
          ctx.strokeRect(startPoint.x, startPoint.y, width, height);
          break;
        case Tool.ELLIPSE:
           ctx.beginPath();
           ctx.ellipse(startPoint.x + width / 2, startPoint.y + height / 2, Math.abs(width / 2), Math.abs(height / 2), 0, 0, 2 * Math.PI);
           ctx.stroke();
          break;
        case Tool.PENCIL:
          if(pencilPoints.length > 1) {
            ctx.beginPath();
            ctx.moveTo(pencilPoints[0].x, pencilPoints[0].y);
            pencilPoints.forEach(p => ctx.lineTo(p.x, p.y));
            ctx.stroke();
          }
          break;
      }
    }
    ctx.restore();
  }, [objects, isDrawing, startPoint, currentPoint, activeTool, selectedObjectId, pencilPoints, transform, linkingObjectIds]);

  useEffect(() => {
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      const container = canvasContainerRef.current;
      if(canvas && container) {
          const dpr = window.devicePixelRatio || 1;
          const rect = container.getBoundingClientRect();
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          canvas.style.width = `${rect.width}px`;
          canvas.style.height = `${rect.height}px`;
          drawObjects();
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [drawObjects, canvasContainerRef]);
  
  const handleStart = (event: React.MouseEvent | React.TouchEvent) => {
    const e = event.nativeEvent;
    setIsInteracting(true);

    if (e instanceof MouseEvent && isSpacePressed) {
      setStartPoint({ x: e.clientX, y: e.clientY });
      return;
    }
    
    if (e instanceof TouchEvent && e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      lastTouchDistance.current = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      setStartPoint({ x: (touch1.clientX + touch2.clientX) / 2, y: (touch1.clientY + touch2.clientY) / 2 });
      return;
    }

    const pos = getCanvasCoordinates(e);
    const clickedObject = [...objects].reverse().find(obj => {
        return pos.x >= obj.x && pos.x <= obj.x + obj.width && pos.y >= obj.y && pos.y <= obj.y + obj.height;
    });

    if (activeTool === Tool.SELECT) {
      setSelectedObjectId(clickedObject ? clickedObject.id : null);
    } else if (activeTool === Tool.LINK) {
      if (clickedObject) {
        toggleLinkingObjectId(clickedObject.id);
      }
    } else {
      setIsDrawing(true);
      setStartPoint(pos);
      setCurrentPoint(pos);
      if(activeTool === Tool.PENCIL) {
        setPencilPoints([pos]);
      }
    }
  };

  const handleMove = (event: React.MouseEvent | React.TouchEvent) => {
    if (!isInteracting) return;
    const e = event.nativeEvent;

    // Pan logic (mouse with spacebar or two-finger touch)
    if ((e instanceof MouseEvent && isSpacePressed) || (e instanceof TouchEvent && e.touches.length === 2)) {
      let currentPanPoint: Point;
      if(e instanceof TouchEvent) {
          const touch1 = e.touches[0];
          const touch2 = e.touches[1];
          currentPanPoint = { x: (touch1.clientX + touch2.clientX) / 2, y: (touch1.clientY + touch2.clientY) / 2 };
      } else {
          currentPanPoint = { x: e.clientX, y: e.clientY };
      }

      const dx = currentPanPoint.x - startPoint.x;
      const dy = currentPanPoint.y - startPoint.y;
      setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setStartPoint(currentPanPoint);

      // Pinch-to-zoom logic
      if (e instanceof TouchEvent && e.touches.length === 2 && lastTouchDistance.current) {
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const currentTouchDistance = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
        const scaleAmount = currentTouchDistance / lastTouchDistance.current;
        const newScale = Math.min(Math.max(0.1, transform.scale * scaleAmount), 10);
        
        const rect = canvasRef.current!.getBoundingClientRect();
        const mousePos = { x: currentPanPoint.x - rect.left, y: currentPanPoint.y - rect.top };
        
        const worldX = (mousePos.x - transform.x) / transform.scale;
        const worldY = (mousePos.y - transform.y) / transform.scale;
        
        const newX = mousePos.x - worldX * newScale;
        const newY = mousePos.y - worldY * newScale;

        setTransform({ scale: newScale, x: newX, y: newY });
        lastTouchDistance.current = currentTouchDistance;
      }
      return;
    }


    if (!isDrawing) return;
    const pos = getCanvasCoordinates(e);
    setCurrentPoint(pos);
    if(activeTool === Tool.PENCIL) {
        setPencilPoints(prev => [...prev, pos]);
    }
  };

  const handleEnd = () => {
    setIsInteracting(false);
    lastTouchDistance.current = null;
    
    if (!isDrawing) return;
    setIsDrawing(false);

    let newObject: Omit<UIObject, 'id' | 'code' | 'backgroundImage' | 'linkToPageId' | 'animationCss'> | null = null;
    if(activeTool === Tool.PENCIL) {
        if(pencilPoints.length < 2) return;
        const xs = pencilPoints.map(p => p.x);
        const ys = pencilPoints.map(p => p.y);
        const minX = Math.min(...xs);
        const minY = Math.min(...ys);
        const maxX = Math.max(...xs);
        const maxY = Math.max(...ys);

        newObject = {
            tool: activeTool, x: minX, y: minY, width: maxX - minX, height: maxY - minY,
            points: pencilPoints.map(p => ({ x: p.x, y: p.y })),
        };
        setPencilPoints([]);
    } else {
        const x = Math.min(startPoint.x, currentPoint.x);
        const y = Math.min(startPoint.y, currentPoint.y);
        const width = Math.abs(startPoint.x - currentPoint.x);
        const height = Math.abs(startPoint.y - currentPoint.y);
        
        if (width < 5 || height < 5) return;
        
        newObject = { tool: activeTool, x, y, width, height };
    }
    
    if (newObject) {
      onObjectDrawn(newObject);
    }
  };
  
  const handleWheel = (event: React.WheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { deltaY } = event;
    const scaleAmount = -deltaY / 500;
    const newScale = Math.min(Math.max(0.1, transform.scale * (1 + scaleAmount)), 10);

    const rect = canvas.getBoundingClientRect();
    const mousePos = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    
    const worldX = (mousePos.x - transform.x) / transform.scale;
    const worldY = (mousePos.y - transform.y) / transform.scale;
    
    const newX = mousePos.x - worldX * newScale;
    const newY = mousePos.y - worldY * newScale;

    setTransform({ scale: newScale, x: newX, y: newY });
};

  useEffect(() => {
    drawObjects();
  }, [drawObjects]);


  return (
    <div className="w-full h-full relative overflow-hidden touch-none">
        <canvas
            ref={canvasRef}
            className={`w-full h-full bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700 ${isSpacePressed ? 'cursor-grab' : ''} ${isPanning ? 'cursor-grabbing' : ''}`}
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            onWheel={handleWheel}
        />
        <div className="absolute bottom-2 right-2 bg-gray-900/80 text-white text-xs px-2 py-1 rounded-md shadow-lg">
            {Math.round(transform.scale * 100)}%
        </div>
    </div>
  );
};

export default Canvas;
