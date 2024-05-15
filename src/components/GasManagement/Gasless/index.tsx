import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../components/ui/tooltip";
import { GaslessType } from "../../../constants/Types";
import Ad from "./Ad";
import { constructFinalUserOpForGasless } from "../../../utils/helper";
import { useConfig } from "../../../context/ConfigProvider";
import * as config from "../../../config/env";
import { MIXPANEL_KEY } from "../../../constants/Enums";
import { Button } from "../../ui/button";

const Gasless = ({
  partialTransaction,
  sendGaslessTransaction,
  isGaslessInactive,
  track,
  shouldShowAd,
}: GaslessType) => {
  const { smartAccountProvider, chainId } = useConfig();

  const [showAd, setShowAd] = useState("");

  const processGaslessTransaction = async () => {
    const finalUserOp = await constructFinalUserOpForGasless(
      smartAccountProvider,
      partialTransaction,
    );

    sendGaslessTransaction(finalUserOp);
  };

  const startAd = async () => {
    if (!isGaslessInactive)
      if (!shouldShowAd || (shouldShowAd && shouldShowAd())) {
        if (track && track.tracker) {
          const { tracker, transactionId, transferDataList } = track;

          tracker.track(MIXPANEL_KEY.Advertisement_Started, {
            transactionId,
            adCompany: "Coinbase",
            chainId,
            transactions: transferDataList,
          });
        }

        setShowAd(`${config.DUMMY_AD_URL}`);
      } else {
        await processGaslessTransaction();
      }
  };

  const goGaslessButton = () => (
    <Button
      disabled={isGaslessInactive}
      onClick={startAd}
      variant={"tsxButton"}
      size={"tsx"}
      className="w-full mx-auto text-[1em]  btn-gradient"
    >
      Approve Gasless Transaction
    </Button>
  );

  return (
    <>
      <div
        className={`flex items-center justify-center text-white text-base mx-4 mb-2 `}
      >
        {isGaslessInactive ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>{goGaslessButton()}</TooltipTrigger>
              <TooltipContent className="bg-secondary-bg text-white border-black ">
                <p className="whitespace-nowrap">
                  Gasless transaction not available as this moment.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          goGaslessButton()
        )}
      </div>
      <Ad
        showAd={showAd}
        setShowAd={setShowAd}
        processGaslessTransaction={processGaslessTransaction}
        track={{
          tracker: track?.tracker,
          transactionId: track?.transactionId || "",
          transferDataList: track?.transferDataList || [""],
          chainId: Number(chainId),
        }}
      />
    </>
  );
};

export default Gasless;
