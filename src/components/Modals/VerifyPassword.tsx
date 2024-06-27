import React, { useState } from "react";
import CryptoJS from "crypto-js";
import { EyeOff, Eye, AlertTriangle } from "react-feather";
import { Button } from "../ui/button";
import { useConfig } from "../../context/ConfigProvider";
import { UserSettingsType } from "../../constants/Types";
import { getUserSettingsData, log } from "../../utils/helper";

interface VerifyPasswordProps {
  isModalOpen: boolean;
  onClose: (_isPassValid: boolean | null) => void;
}

const VerifyPassword = ({ isModalOpen, onClose }: VerifyPasswordProps) => {
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showPasswordError, setShowPasswordError] = useState<boolean>(false);
  const { EOA } = useConfig();

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setShowPasswordError(false);
  };

  const toggleShowPassword = () => {
    setShowPassword((prevState) => !prevState);
  };

  let passwordFromLocal: string | null = null;
  const retrieveEncryptedPassword = async () => {
    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();

      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        passwordFromLocal = usersSettings[userIndex].settings.security.password;
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
    return passwordFromLocal;
  };

  retrieveEncryptedPassword();

  const decryptPassword = (
    encryptedAddress: string,
    userPassword: string,
    userEOA: string,
  ) => {
    const bytes = CryptoJS.AES.decrypt(encryptedAddress, userPassword);

    if (bytes.toString(CryptoJS.enc.Utf8) === userEOA) {
      onClose(true);
    } else {
      setShowPasswordError(true);
    }
  };

  const handleConfirmClick = () => {
    if (passwordFromLocal !== null) {
      decryptPassword(passwordFromLocal, password, EOA);
    }
  };

  return (
    <>
      {isModalOpen && (
        <div className="fixed top-0 w-full h-full bg-black bg-opacity-80 z-50 flex justify-center items-center">
          <div className=" relative flex flex-col gap-3 p-4 w-[90%] justify-center items-center rounded-xl shadow-lg bg-secondary-bg">
            <div className="flex flex-col justify-center items-center gap-2">
              <p className="text-md  tracking-wide">Enter your Password</p>
              <p className=" text-gray-400 text-sm">
                Continue with your current password
              </p>
            </div>
            <div className=" relative mt-5 mb-2 w-full">
              {showPasswordError && (
                <div className=" absolute right-2 -top-7 flex justify-end items-center text-sm gap-1 py-2">
                  <AlertTriangle size={14} className="text-red-500 " />
                  <span className="text-red-500 text-xs">Wrong Password</span>
                </div>
              )}
              <div
                className={`flex border rounded-lg pl-3 pr-2 py-2 justify-between items-center ${
                  password ? "opacity-95" : "opacity-60"
                }`}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={handlePasswordChange}
                  className="bg-transparent focus:outline-none w-full mr-2"
                />

                <span
                  onClick={toggleShowPassword}
                  className="transition-opacity duration-300"
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </span>
              </div>
            </div>
            <div className=" flex w-full justify-center items-center gap-2">
              <Button
                onClick={() => {
                  onClose(null);
                }}
                className="group w-full transition-transform  font-semibold tracking-wider bg-card-bg2  hover:bg-red-800"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  handleConfirmClick();
                }}
                className="group w-full transition-transform  font-semibold tracking-wider bg-green-600 hover:bg-green-500"
              >
                Continue
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VerifyPassword;
