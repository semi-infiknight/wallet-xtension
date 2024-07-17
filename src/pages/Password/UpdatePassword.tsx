import React, { useState } from "react";
import { EyeOff, Eye, Shield, AlertTriangle } from "react-feather";
import { useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import toast from "react-hot-toast";
import PageTitle from "../../components/PageTitle";
import {
  PAGE_TITLE_BUTTON_TYPE,
  DEVICE_AUTH_TYPE,
} from "../../constants/Enums";
import {
  getUserSettingsData,
  setUserSettingsData,
  log,
} from "../../utils/helper";
import { UserSettingsType } from "../../constants/Types";
import useWalletConfig from "../../lib/store/hooks/useWalletConfig";

const isPasswordStrong = (password: string): boolean => {
  // Basic strength check: at least 8 characters, one uppercase, one lowercase, one number
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  return regex.test(password);
};

const UpdatePassword = () => {
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  const navigate = useNavigate();
  const { eoaAddress } = useWalletConfig();

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setConfirmPassword(e.target.value);
  };

  const isPasswordMatch = password === confirmPassword;
  const isPasswordValid = isPasswordStrong(password);

  const toggleShowPassword = () => {
    setShowPassword((prevState) => !prevState);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword((prevState) => !prevState);
  };

  const encryptPassword = async (
    walletAddress: string,
    userPassword: string,
  ) => {
    const encryptedAddress = CryptoJS.AES.encrypt(
      walletAddress,
      userPassword,
    ).toString();

    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();

      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === eoaAddress,
      );

      if (userIndex !== -1) {
        usersSettings[userIndex].settings.security.password = encryptedAddress;
        usersSettings[userIndex].settings.security.authenticationType =
          DEVICE_AUTH_TYPE.PASSWORD;
        setUserSettingsData(usersSettings);
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
  };

  const handleUpdatePasswordClick = () => {
    if (isPasswordMatch) {
      encryptPassword(eoaAddress, password);
      setPassword("");
      setConfirmPassword("");
      toast.success("Password set successfully");
      navigate("/settings/security");
    }
  };

  return (
    <>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
        rightDestinationRoute="/settings/security"
        title="Update Password"
      />
      <div className="px-2">
        <p className="px-2 text-wrap text-center text-gray-300 text-sm">
          Change the password to unlock your wallet each time you use your
          computer.
          <br /> It can't be used to recover your wallet.
        </p>
        <div className="px-2 my-3">
          <div className="my-5">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold my-2 ml-1">New Password</p>
              <div className="flex items-center text-xs px-2 place-self-end mb-1">
                {password === "" ? (
                  <span className="text-gray-500 ">8 min characters</span>
                ) : (
                  <>
                    {isPasswordValid && (
                      <div className="flex justify-center items-center gap-1">
                        <span className="text-green-500">Strong</span>
                        <Shield size={15} className="text-green-500" />
                      </div>
                    )}
                    {!isPasswordValid && (
                      <div className="flex justify-center items-center gap-1">
                        <span className="text-red-500">Weak</span>
                        <AlertTriangle size={15} className="text-red-500" />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <div
              className={`flex border-2 rounded-xl pl-3 pr-2 py-3 justify-between items-center ${
                password ? "opacity-100" : "opacity-40"
              }`}
            >
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter Password"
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
          <div className="my-5">
            <p className="text-sm font-bold my-2 ml-1">Confirm Password</p>
            <div
              className={`flex border-2 rounded-xl pl-3 pr-2 py-3 justify-between items-center ${
                confirmPassword ? "opacity-100" : "opacity-40"
              }`}
            >
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                className="bg-transparent focus:outline-none w-full mr-2"
              />

              <span
                onClick={toggleShowConfirmPassword}
                className="transition-opacity duration-300"
              >
                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </span>
            </div>
            {!isPasswordMatch && confirmPassword !== "" && (
              <span className="text-gray-400 text-sm">
                Passwords do not match
              </span>
            )}
          </div>
        </div>
        <button
          disabled={!isPasswordMatch && password.length >= 8}
          onClick={handleUpdatePasswordClick}
          className={`p-4 w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 duration-200 rounded-full bg-white text-gray-950 font-semibold tracking-wider mt-3 ${
            !isPasswordMatch || password === "" || password.length < 8
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-opacity-80"
          }`}
        >
          Update Password
        </button>
      </div>
    </>
  );
};

export default UpdatePassword;
