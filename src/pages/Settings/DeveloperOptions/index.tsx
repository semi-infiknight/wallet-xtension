import { useEffect, useState } from "react";
import PageTitle from "../../../components/PageTitle";
import Switch from "../../../components/Switch";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import {
  getDevelopModeData,
  setDevelopModeData,
  log,
} from "../../../utils/helper";

const DeveloperOptions = () => {
  const temp = "";
  const [developerMode, setDeveloperMode] = useState(false);

  useEffect(() => {
    async function getDeveloperOptions() {
      const isActive: boolean = await getDevelopModeData();

      setDeveloperMode(isActive);
    }
    getDeveloperOptions();
  });

  const toggleSwitch = async () => {
    setDevelopModeData(!developerMode);
    setDeveloperMode(!developerMode);
  };

  log("This is temp", temp);
  return (
    <div className="relative h-full ">
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute="/dashboard/settings"
        title="Developer Options"
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <div className="flex justify-center w-[80%] m-auto">
        <div className=" group bottom-4 w-full flex justify-between items-center   ">
          <p className=" font-sans font-semibold tracking-wide ">
            Developer Mode
          </p>
          <Switch value={developerMode} onChange={toggleSwitch} />
        </div>
      </div>
    </div>
  );
};

export default DeveloperOptions;
