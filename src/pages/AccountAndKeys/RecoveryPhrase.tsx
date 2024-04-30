import { Copy, FileText } from "react-feather";
import { useLocation, useNavigate } from "react-router-dom";

import { useEffect } from "react";
import { PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import { Button } from "../../components/ui/button";
import PageTitle from "../../components/PageTitle";
import {
  copyToClipboard,
  getDevicesFromStorage,
  getItemFromStorage,
} from "../../utils/helper";
import MixPanel from "../../utils/MixPanel";

const RecoveryPhrase = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state;
  const mnemonic = locationState.split(" ");

  const walletAddress = getItemFromStorage("smartAccount");
  const allDevices = getDevicesFromStorage();

  useEffect(() => {
    const filteredDevice = allDevices.filter(
      (d: any) => d.address === walletAddress,
    )?.[0];

    MixPanel.track("Successful Export Mnemonic", {
      name: filteredDevice?.name,
      walletAddress,
    });
  }, []);

  const createArraysOfMnemonic = () => {
    const array1: any = [];
    const array2: any = [];
    const array3: any = [];

    mnemonic.map((word: any, index: any) => {
      if (index % 3 === 0) {
        array1.push(word);
      } else if (index % 3 === 1) {
        array2.push(word);
      } else {
        array3.push(word);
      }

      return null;
    });

    return { arr1: array1, arr2: array2, arr3: array3 };
  };

  const generateMnemonicView = () => {
    const { arr1, arr2, arr3 } = createArraysOfMnemonic();

    return (
      <>
        <div className="flex gap-2 text-sm divide-x divide-opacity-30 divide-gray-200">
          <div className="ml-2">
            {arr1.map((word: string, index: any) => (
              <div key={index} className="flex gap-2 w-24 my-1 ">
                <span className="w-[20%] text-center text-neutral-400">
                  {1 + index * 3}
                </span>
                <span>{word}</span>
              </div>
            ))}
          </div>
          <div>
            {arr2.map((word: string, index: any) => (
              <div key={index} className="flex gap-2 w-24 ml-2 my-1">
                <span className="w-[20%] text-center text-neutral-400">
                  {2 + index * 3}
                </span>
                <span>{word}</span>
              </div>
            ))}
          </div>
          <div>
            {arr3.map((word: string, index: any) => (
              <div key={index} className="flex gap-2 w-24 ml-2 my-1">
                <span className="w-[20%] text-center text-neutral-400">
                  {3 + index * 3}
                </span>
                <span>{word}</span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
        leftDestinationRoute="/settings/warning-page"
        title=""
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />
      <div className="w-full mx-auto">
        <div className="flex flex-col gap-3 justify-center items-center w-[90%] mx-auto mt-5">
          <p className="text-sm font-semibold tracking-wide flex gap-2">
            <FileText size={20} />
            <span>Your Secret Recovery Phrase</span>
          </p>
          <p className="text-xs text-center">
            Anyone who has these words can access your entire wallet! You should
            never share them
          </p>
        </div>

        <div className="w-[95%] mx-auto flex gap-3 justify-center items-center py-4 px-2 bg-card-bg rounded-xl divide-x divide-neutral-400 divide-opacity-50 mt-10 ">
          {generateMnemonicView()}
        </div>

        <button
          onClick={() => {
            copyToClipboard(locationState, "Copied to clipboard");
          }}
          className="flex gap-2 text-sm mt-10 mx-auto justify-center items-center hover:scale-105 "
        >
          <Copy size={20} />
          <span>Copy To Clipboard</span>
        </button>
      </div>

      <Button
        variant={"tsxButton"}
        className="flex gap-2 bottom-4 absolute left-1/2 translate-x-[-50%] "
        size={"tsx"}
        onClick={() => navigate("/dashboard/settings")}
      >
        <FileText />
        <span>I've saved these words</span>
      </Button>
    </>
  );
};

export default RecoveryPhrase;
