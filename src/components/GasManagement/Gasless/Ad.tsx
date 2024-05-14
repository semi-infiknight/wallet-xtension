import { useEffect, useState } from "react";
import { AdType } from "../../../constants/Types";
import { MIXPANEL_KEY } from "../../../constants/Enums";

const Ad = ({
  showAd,
  setShowAd,
  processGaslessTransaction,
  track,
}: AdType) => {
  const [timerRemainingTime, setTimerRemainingTime] = useState(10);

  useEffect(() => {
    let interval: any;

    if (showAd !== "" && timerRemainingTime > 0) {
      interval = setInterval(() => {
        setTimerRemainingTime(timerRemainingTime - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [showAd, timerRemainingTime]);

  return (
    <div
      className={` ${
        showAd !== "" ? "" : "hidden"
      } fixed top-0 left-0 w-full h-full flex items-center justify-center bg-black z-50 bg-opacity-85 text-white`}
    >
      <div className="absolute top-1 right-1  flex justify-center items-center">
        <button
          disabled={!!timerRemainingTime}
          className="border-2 px-4 py-2 rounded-lg hover:bg-accent hover:text-gray-900"
          onClick={() => {
            if (track && track.tracker) {
              const { tracker, transactionId, transferDataList, chainId } =
                track;

              tracker.track(MIXPANEL_KEY.Advertisement_Served, {
                transactionId,
                adCompany: "Coinbase",
                chainId,
                transactions: transferDataList,
              });
            }

            setShowAd("");
            processGaslessTransaction();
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
        src={showAd}
        autoPlay={true}
        controls={false}
      ></video>
    </div>
  );
};

export default Ad;
