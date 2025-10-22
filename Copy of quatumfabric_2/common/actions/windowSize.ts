import { Dispatch } from "redux";

export const UPDATING_WINDOW_SIZE = "UPDATING_WINDOW_SIZE";
export function updateWindowSize(width: number) {
  return (dispatch: Dispatch<{ type: string; windowSize: number }>): void => {
    dispatch({ type: UPDATING_WINDOW_SIZE, windowSize: width });
  };
}
