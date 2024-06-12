import React, { useState } from "react";
import { Menu, AlertTriangle, Eye, EyeOff } from "react-feather";
import { useNavigate } from "react-router-dom";
import WalletX from "../../../assets/icons/walletX-Full.png";

import DropDown from "../../../../src/components/ui/dropdown";
import LoginAndLockScreenOptions from "../../../components/LoginAndLockScreenOptions";

import { DeviceType } from "../../../../src/constants/Types";
import fingerPrint from "../../../assets/fingerPrintblack.svg";
import { DEVICE_AUTH_TYPE } from "../../../../src/constants/Enums";
import { DeviceDefault } from "../../../../src/constants/TypesDefaults";
import PeekingIllustrations from "../../../components/PeekingIllustrations";

const listOfDevices: DeviceType[] = [
  {
    address: "0x123...abcd",
    hashCode: "adsfasdf",
    id: "123",
    name: "Shakti",
    signer: "0x123...abcd",
    mnemonic: "abcd abcd abcd",
    index: 0,
    authType: DEVICE_AUTH_TYPE.PASSKEY,
  },
  {
    address: "0x123...abcd",
    hashCode: "adsfasdf",
    id: "123",
    name: "Arjun ",
    signer: "0x123...abcd",
    mnemonic: "abcd abcd abcd",
    index: 0,
    authType: DEVICE_AUTH_TYPE.PASSKEY,
  },
  {
    address: "0x123...abcd",
    hashCode: "adsfasdf",
    id: "123",
    name: "Suraj ",
    signer: "0x123...abcd",
    mnemonic: "abcd abcd abcd",
    index: 0,
    authType: DEVICE_AUTH_TYPE.PASSKEY,
  },
  {
    address: "0x123...abcd",
    hashCode: "adsfasdf",
    id: "123",
    name: "Sandeep",
    signer: "0x123...abcd",
    mnemonic: "abcd abcd abcd",
    index: 1,
    authType: DEVICE_AUTH_TYPE.PASSWORD,
  },
  {
    address: "0x123...abcd",
    hashCode: "adsfasdf",
    id: "123",
    name: "Rohit",
    signer: "asdf",
    mnemonic: "abcd abcd abcd",
    index: 2,
    authType: DEVICE_AUTH_TYPE.BOTH,
  },
];

const LoginPage = () => {
  const navigate = useNavigate();
  const [userPassword, setUserPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showPasswordError, setShowPasswordError] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedWallet, setSelectedWallet] =
    useState<DeviceType>(DeviceDefault);
  const [showImages, setShowImages] = useState(true);

  const validatePassword = (password: string): boolean => {
    const correctPassword = "correctPassword";

    return password === correctPassword;
  };

  const handleUserPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const password = e.target.value;

    setUserPassword(password);
    setShowPasswordError(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);

    if (showPassword) {
      setShowImages(true);
    } else {
      setShowImages(false);
    }
  };

  const handleLoginClick = () => {
    if (!validatePassword(userPassword)) {
      setShowPasswordError(true);
    } else {
      navigate("/welcome");
    }
  };

  const toggleModal = () => {
    setShowModal(!showModal);
  };

  return (
    <div className="h-full w-full bg-primary-bg">
      <div className="bg-primary-bg relative h-full w-full px-4 flex flex-col">
        <PeekingIllustrations toggleImages={showImages} />
        <div className="flex justify-end p-2 mt-4">
          <Menu
            onClick={toggleModal}
            size={30}
            className="justify-self-end opacity-80 hover:opacity-100 relative z-10"
          />
          <LoginAndLockScreenOptions
            actionBtnRoute="/register"
            actionBtnTitle="Create new account"
            showModal={showModal}
            toggleModal={toggleModal}
          />
        </div>

        <div className="mt-20 px-2">
          <img src={WalletX} alt="Logo" />
        </div>

        <div className="w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 flex flex-col gap-4 text-md font-semibold pt-0">
          <div className="w-full">
            <DropDown
              listOfWallets={listOfDevices}
              setSelectedWallet={setSelectedWallet}
            />
          </div>
          {selectedWallet.authType !== DEVICE_AUTH_TYPE.PASSKEY && (
            <div>
              {showPasswordError && (
                <div className=" flex justify-end items-center text-sm gap-1 py-2">
                  <AlertTriangle size={16} className="text-red-500 " />
                  <span className="text-red-500">Wrong Password</span>
                </div>
              )}

              <div
                className={`relative rounded-xl backdrop-blur-lg ${
                  userPassword ? "opacity-100" : "opacity-60"
                }`}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={userPassword}
                  onChange={handleUserPasswordChange}
                  className="border-2 rounded-xl bg-transparent focus:outline-none w-full py-5 pl-2 pr-10"
                  onFocus={() => {
                    setShowImages(false);
                  }}
                  onBlur={() =>
                    showPassword === true
                      ? setShowImages(false)
                      : setShowImages(true)
                  }
                />

                <span
                  onClick={togglePasswordVisibility}
                  className="transition-opacity duration-300 absolute top-1/2 -translate-y-1/2 right-4"
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </span>
              </div>
            </div>
          )}

          {selectedWallet.authType === DEVICE_AUTH_TYPE.PASSKEY ? (
            <button
              onClick={handleLoginClick}
              className="p-4 max-h-14 w-full duration-200 rounded-full bg-white text-black hover:bg-opacity-80 flex justify-center items-center gap-1 "
              disabled={userPassword === ""}
            >
              <span>Unlock with</span>
              <img
                className="h-10"
                src={fingerPrint}
                alt="Finger print icon for passkeys"
              />
            </button>
          ) : (
            <div className="w-full max-h-14 flex gap-1 justify-between items-center ">
              <button
                onClick={handleLoginClick}
                className="p-4 w-[80%] duration-200 rounded-l-full bg-white text-black hover:bg-opacity-80"
                disabled={userPassword === ""}
              >
                Unlock
              </button>
              <button
                className="rounded-l-md rounded-2xl h-full p-3 bg-white"
                onClick={handleLoginClick}
              >
                <img
                  className="h-[1.95em]"
                  src={fingerPrint}
                  alt="fingerPrint"
                />
              </button>
            </div>
          )}
          <button
            onClick={() => navigate("/landing")}
            className="p-4 rounded-[2rem] duration-200 w-full hover:bg-zinc-800 whitespace-nowrap"
          >
            Create a new wallet
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
