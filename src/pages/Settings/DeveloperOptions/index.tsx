import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageTitle from "../../../components/PageTitle";
import ToggleSwitch from "../../../components/ToggleSwitch";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import { getDevelopModeData } from "../../../utils/helper";

const DeveloperOptions = () => {
  // const [developerMode, setDeveloperMode] = useState(false);
  const [showTestnet, setShowTestnet] = useState(false);
  const [turnOffAds, setTurnOffAds] = useState(false);

  useEffect(() => {
    async function getDeveloperOptions() {
      const isActive: boolean = await getDevelopModeData();

      setDeveloperMode(isActive);
    }
    getDeveloperOptions();
  });

  // const toggleSwitch = async () => {
  //   setDevelopModeData(!developerMode);
  //   setDeveloperMode(!developerMode);
  // };

  const toggleTestnet = () => {
    if (showTestnet === true) {
      setShowTestnet(false);
      setTurnOffAds(false);
    } else {
      setShowTestnet(true);
    }
  };

  const toggleAds = () => {
    if (turnOffAds === true) {
      setTurnOffAds(false);
    } else if (showTestnet) {
      setTurnOffAds(true);
    } else {
      toast.error("Ads turned off on testnet");
    }
  };

  return (
    <div className="relative h-full ">
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute="/dashboard/settings"
        title="Developer Options"
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <div className="px-2">
        <div
          className={`flex justify-between items-center gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg pl-4  pr-2 py-3  w-full`}
        >
          <h1 className="font-medium text-md "> Testnet </h1>

          <ToggleSwitch
            width={35}
            value={showTestnet}
            onChange={toggleTestnet}
          />
        </div>
        <div
          className={`flex justify-between items-center gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg pl-4  pr-2 py-3  w-full`}
        >
          <h1 className="font-medium text-md "> Turn off Ads on testnet</h1>

          <ToggleSwitch width={35} value={turnOffAds} onChange={toggleAds} />
        </div>
      </div>
    </div>
  );
};

export default DeveloperOptions;
