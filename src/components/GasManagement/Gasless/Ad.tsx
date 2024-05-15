import { useEffect, useState } from "react";
import { AdType } from "../../../constants/Types";

const Ad = ({ adModal, handleAdComplete }: AdType) => {
  const [timerRemainingTime, setTimerRemainingTime] = useState(10);

  useEffect(() => {
    let interval: any;

    if (
      adModal &&
      adModal.isOpen &&
      adModal.ad !== "" &&
      timerRemainingTime > 0
    ) {
      interval = setInterval(() => {
        setTimerRemainingTime(timerRemainingTime - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [adModal, adModal.isOpen, adModal.ad, timerRemainingTime]);

  return (
    <div
      className={` ${
        adModal.isOpen && adModal.ad !== "" ? "" : "hidden"
      } fixed top-0 left-0 w-full h-full flex items-center justify-center bg-black z-50 bg-opacity-85 text-white`}
    >
      <div className="absolute top-1 right-1  flex justify-center items-center">
        <button
          disabled={!!timerRemainingTime}
          className="border-2 px-4 py-2 rounded-lg hover:bg-accent hover:text-gray-900"
          onClick={() => {
            handleAdComplete({
              isOpen: false,
              ad: "",
            });
          }}
        >
          {timerRemainingTime ? (
            <>
              {" "}
              Gasless in <span className="font-bold">{timerRemainingTime}</span>
            </>
          ) : (
            <span className="font-bold">Skip</span>
          )}
        </button>
      </div>
      <video
        className="max-w-[270px]"
        src={adModal.ad}
        autoPlay={true}
        controls={false}
      ></video>
    </div>
  );
};

export default Ad;
