import React, { useState, useEffect } from "react";
import { X } from "react-feather";
import { useNavigate } from "react-router-dom";
import localforage from "localforage";
import { Button } from "../ui/button";
import { DEVICE_AUTH_TYPE } from "../../../src/constants/Enums";
import { UserSettingsType } from "../../../src/constants/Types";
import { useConfig } from "../../context/ConfigProvider";
import { log } from "../../../src/utils/helper";

interface AddPasswordAndPasskeysProps {
  isModalOpen: boolean;
  onClose: () => void;
  modalType: DEVICE_AUTH_TYPE;
}

const AddPasswordAndPasskeys = ({
  isModalOpen,
  onClose,
  modalType,
}: AddPasswordAndPasskeysProps) => {
  const navigate = useNavigate();
  const { EOA } = useConfig();

  const [isPasswordNull, setIsPasswordNull] = useState<boolean>(false);
  const [isPasskeysNull, setIsPasskeysNull] = useState<boolean>(false);

  const addPasskeys = () => {
    // Implement the logic to add passkeys
    // After adding passkeys, call onClose(true) to close the modal and update the switch state
    onClose();
  };

  const handleEnablePasswordAndPasskeys = async () => {
    try {
      const usersSettings: UserSettingsType[] =
        (await localforage.getItem<UserSettingsType[]>("usersSettings")) || [];
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        const currentAuthType =
          usersSettings[userIndex].settings.security.authenticationType;

        if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
          if (currentAuthType === DEVICE_AUTH_TYPE.NONE) {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.PASSWORD;
          } else if (currentAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.BOTH;
          }
        } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
          if (currentAuthType === DEVICE_AUTH_TYPE.NONE) {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.PASSKEY;
          } else if (currentAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
            usersSettings[userIndex].settings.security.authenticationType =
              DEVICE_AUTH_TYPE.BOTH;
          }
        }

        await localforage.setItem("usersSettings", usersSettings);
        onClose();
      }
    } catch (error) {
      log("Error enabling password and passkeys:", error);
    }
  };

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
          const { password, biometrics } =
            usersSettings[userIndex].settings.security;

          setIsPasswordNull(password === null);
          setIsPasskeysNull(biometrics === null);
        }
      } catch (error) {
        log("Error fetching security settings:", error);
      }
    };

    fetchSecuritySettings();
  }, [EOA]);

  return (
    <>
      {isModalOpen && (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div className="relative flex flex-col gap-3 p-4 w-[90%] mx-auto justify-center items-center rounded-xl shadow-lg bg-secondary-bg">
            <div className="mb-2">
              <p className="text-md tracking-wide">
                Enable
                {modalType === DEVICE_AUTH_TYPE.PASSWORD
                  ? " Password "
                  : " Passkey "}
              </p>
              <X
                className="absolute top-4 right-2 hover:opacity-70"
                onClick={() => {
                  onClose();
                }}
              />
            </div>
            <div className="relative w-full text-center text-gray-400 text-xs">
              {`Enable ${
                modalType === DEVICE_AUTH_TYPE.PASSWORD
                  ? " Password"
                  : " Passkey"
              } to make your wallet more secure and also you can use it as an added authentication for your transactions.`}
            </div>
            <Button
              onClick={() => {
                if (modalType === DEVICE_AUTH_TYPE.PASSWORD) {
                  if (isPasswordNull) {
                    navigate("/settings/security/add-password");
                  } else {
                    handleEnablePasswordAndPasskeys();
                  }
                } else if (modalType === DEVICE_AUTH_TYPE.PASSKEY) {
                  if (isPasskeysNull) {
                    addPasskeys();
                  } else {
                    handleEnablePasswordAndPasskeys();
                  }
                }
              }}
              className="group w-full transition-transform bg-card-bg2 hover:bg-card-bg2"
            >
              {modalType === DEVICE_AUTH_TYPE.PASSWORD &&
                isPasswordNull &&
                "Add Password"}
              {modalType === DEVICE_AUTH_TYPE.PASSWORD &&
                !isPasswordNull &&
                "Enable Password"}
              {modalType === DEVICE_AUTH_TYPE.PASSKEY &&
                isPasskeysNull &&
                "Add Passkey"}
              {modalType === DEVICE_AUTH_TYPE.PASSKEY &&
                !isPasskeysNull &&
                "Enable Passkey"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default AddPasswordAndPasskeys;
