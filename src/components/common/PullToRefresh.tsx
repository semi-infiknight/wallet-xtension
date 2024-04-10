import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { mouseMoveWhilstDown } from "../../utils/helper";

const PullToRefresh = () => {
  const navigate = useNavigate();
  const [startPoint, setStartPoint] = useState(0);
  const [pullChange, setPullChange] = useState(0);
  const refreshCont = useRef<any>();

  const initLoading = () => {
    refreshCont?.current?.classList?.add("loading");
    setStartPoint(0);
    setTimeout(() => {
      navigate("/dashboard");
    }, 1000);
  };

  const pullStart = (e: MouseEvent) => {
    const { screenY } = e;

    setStartPoint(screenY);
  };

  const pull = (e: MouseEvent) => {
    const { screenY } = e;
    const pullLength =
      startPoint < screenY ? Math.abs(screenY - startPoint) : 0;

    setPullChange(pullLength);
  };
  const pullCheck = () => {
    mouseMoveWhilstDown(window, pull);
  };

  const endPull = () => {
    setPullChange(0);
    if (pullChange > 100) initLoading();
  };

  useEffect(() => {
    window.addEventListener("mousedown", pullStart);
    window.addEventListener("mousemove", pullCheck);
    window.addEventListener("mouseup", endPull);
    return () => {
      window.removeEventListener("mousedown", pullStart);
      window.removeEventListener("mousemove", pullCheck);
      window.removeEventListener("mouseup", endPull);
    };
  });

  return (
    <div
      ref={refreshCont}
      className="refresh-container w-fit -mt-10 m-auto"
      style={{ marginTop: pullChange / 3.118 || "" }}
    >
      <div className="refresh-icon p-2 rounded-full">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-6 h-6"
          style={{ transform: `rotate(${pullChange}deg)` }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
          />
        </svg>
      </div>
    </div>
  );
};

export default PullToRefresh;
