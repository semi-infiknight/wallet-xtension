import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import localforage from "localforage";
import { ChevronRight } from "react-feather";
import fingerPrint from "../../../assets/fingerPrintblack.svg";
import PageTitle from "../../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../../src/constants/Enums";
import { UserSettingsType } from "../../../../src/constants/Types";
import { useConfig } from "../../../context/ConfigProvider";
import { log } from "../../../../src/utils/helper";

const Security = () => {
  const [passwordAdded, setPasswordAdded] = useState(false);
  const [autoLockTimer, setAutoLockTimer] = useState<string>("");
  const navigate = useNavigate();

  const { EOA } = useConfig();

  useEffect(() => {
    const fetchSecuritySettings = async () => {
      try {
        const usersSettings: UserSettingsType[] =
          (await localforage.getItem<UserSettingsType[]>("usersSettings")) ||
          [];
        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === EOA,
        );

        if (userIndex !== -1) {
          const { autoLockTimerLabel, password } =
            usersSettings[userIndex].settings.security;

          setAutoLockTimer(autoLockTimerLabel);
          setPasswordAdded(password !== null);
        } else {
          setAutoLockTimer("15 minutes");
          setPasswordAdded(false);
        }
      } catch (error) {
        log("Error fetching security settings:", error);
      }
    };

    fetchSecuritySettings();
  }, [EOA]);

  return (
    <>
      <div>
        <PageTitle
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftDestinationRoute="/dashboard/settings"
          title="Security"
          rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        />
        <div className="px-2">
          <Link
            to="/settings/security/autolock"
            className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
          >
            <h1 className="font-medium text-md">Auto-lock Timer</h1>
            <div className="flex justify-center items-center">
              <p className="text-gray-300 text-xs">{autoLockTimer}</p>
              <ChevronRight />
            </div>
          </Link>
          {passwordAdded ? (
            <div
              onClick={() => {
                navigate("/settings/security/password");
              }}
              className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
            >
              <h1 className="font-medium text-md">Change Password</h1>
              <ChevronRight />
            </div>
          ) : (
            <div
              onClick={() => {
                navigate("/settings/security/update-password");
              }}
              className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
            >
              <h1 className="font-medium text-md">Add Password</h1>
              <ChevronRight />
            </div>
          )}
          <div
            className={`flex justify-between gap-1 text-gray-100 hover:bg-card-bg cursor-pointer rounded-lg pl-4 pr-2 py-3 w-full`}
          >
            <h1 className="font-medium text-md"> Add Passkeys</h1>
            <img className="h-7" src={fingerPrint} alt="finger print added" />
          </div>
        </div>
      </div>
    </>
  );
};

export default Security;
