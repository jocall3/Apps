import * as React from "react";
import { useSpring, animated } from "react-spring";
import useMeasure from "react-use-measure";
import { cn } from "~/common/utilities/cn";

export interface AnimationProps extends UIContainerProps {
  /** Sets initial state for animation */
  animationState: boolean;
}

/**
 * Animates child content to fade in and fade out.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-animation--docs)
 */
export default function Animation({
  children,
  className,
  animationState,
}: React.PropsWithChildren<AnimationProps>) {
  const [ref, { height: viewHeight }] = useMeasure();

  const props = useSpring({
    height: animationState ? viewHeight : 0,
  });

  return (
    <animated.div
      className={cn("relative overflow-hidden", className)}
      style={{ ...props }}
    >
      <div ref={ref}>{children}</div>
    </animated.div>
  );
}
