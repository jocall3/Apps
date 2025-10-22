import React from "react";
import { BeatLoader } from "react-spinners";

function Loading() {
  return (
    <div className="flex justify-center">
      <BeatLoader color="#FFFFFF" size={8} />
    </div>
  );
}

export default Loading;
