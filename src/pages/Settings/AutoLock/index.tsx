import React from "react";
import PageTitle from "../../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../../src/constants/Enums";
import autolock from "../../../assets/autolock.svg";

const AutoLock = () => (
  <div className="relative h-full w-full">
    <PageTitle
      leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
      leftDestinationRoute="/dashboard/settings"
      title="Auto Lock"
      rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
    />
    <div className="flex flex-col items-center">
      <img src={autolock} alt="autolock" className="h-28 w-28 " />
    </div>
    <p className="text-sm text-center mt-4 opacity-80">
      Required password to view WalletX after:
    </p>

    <div className="relative flex items-center mt-6">
      <input
        type="number"
        className="py-3 pl-2 pr-[4em] mx-2 w-full bg-black border-2 border-zinc-600 rounded-xl focus:outline-none "
      />
      <span className="absolute text-sm right-4 opacity-80">Minutes</span>
    </div>

    <div className="flex flex-col justify-center gap-4 absolute bottom-4 w-full px-4">
      <button className="w-full py-3 mx-auto text-black bg-white hover:bg-opacity-80 rounded-full border-2">
        Set
      </button>

      <button className="w-full  py-3 mx-auto text-white rounded-full ">
        Cancel
      </button>
    </div>
  </div>
);

export default AutoLock;
