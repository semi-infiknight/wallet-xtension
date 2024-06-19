import { useState, useEffect } from "react";
import localforage from "localforage";
import PageTitle from "../../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../../src/constants/Enums";
import check from "../../../assets/check.svg";
import time from "../../../../src/constants/time";
import { useConfig } from "../../../context/ConfigProvider";
import { UserSettingsType } from "../../../../src/constants/Types";
import { log } from "../../../../src/utils/helper";
import PageTransitionWrapper from "../../../../src/components/PageTransitionWrapper";

const AutoLock = () => {
  const [selectedTime, setSelectedTime] = useState<null | number>(null);

  const { EOA } = useConfig();

  useEffect(() => {
    const fetchAutoLockSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] =
          (await localforage.getItem<UserSettingsType[]>("usersSettings")) ||
          [];
        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { autoLockTimer } = usersSettings[userIndex].settings.security;

          setSelectedTime(autoLockTimer);
        }
      } catch (error) {
        log("Error fetching auto-lock settings:", error);
      }
    };

    fetchAutoLockSettings();
  }, [EOA]);

  const updateAutoLockTime = async (_time: number, _label: string) => {
    try {
      const usersSettings: UserSettingsType[] =
        (await localforage.getItem<UserSettingsType[]>("usersSettings")) || [];
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        usersSettings[userIndex].settings.security.autoLockTimer = _time;
        usersSettings[userIndex].settings.security.autoLockTimerLabel = _label;
        await localforage.setItem("usersSettings", usersSettings);
      }
    } catch (error) {
      log("Error updating auto-lock time:", error);
    }
  };

  return (
    <PageTransitionWrapper>
      <div className="h-full w-full">
        <PageTitle
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftDestinationRoute="/settings/security"
          title="Auto Lock"
          backRouteState={true}
          rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        />

        <div className="h-[530px] rounded-xl mx-2 bg-card-bg flex flex-col divide-y divide-gray-700">
          {time.map((item) => (
            <div
              key={item.minutes}
              onClick={() => {
                setSelectedTime(item.minutes);
                if (selectedTime !== null) {
                  updateAutoLockTime(selectedTime, item.time);
                }
              }}
              className="flex-grow flex items-center justify-between pl-6 pr-4 text-sm"
            >
              {item.time}
              {selectedTime === item.minutes && (
                <img src={check} className="h-5" />
              )}
            </div>
          ))}
        </div>
      </div>
    </PageTransitionWrapper>
  );
};

export default AutoLock;
