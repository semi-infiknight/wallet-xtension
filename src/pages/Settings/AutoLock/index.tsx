import { useState } from "react";
import PageTitle from "../../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../../src/constants/Enums";
import check from "../../../assets/check.svg";
import time from "../../../../src/constants/time";

const AutoLock = () => {
  const [selectedTime, setSelectedTime] = useState<null | number>(null);

  return (
    <div className="h-full w-full">
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        leftDestinationRoute="/dashboard/settings"
        title="Auto Lock"
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <div className="h-[520px] rounded-xl mx-2 bg-card-bg flex flex-col divide-y divide-gray-700">
        {time.map((item) => (
          <div
            onClick={() => setSelectedTime(item.minutes)}
            className="flex-grow flex items-center justify-between pl-6 pr-4 text-sm"
          >
            {item.time}
            {selectedTime === item.minutes && (
              <img src={check} className="h-6" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AutoLock;
