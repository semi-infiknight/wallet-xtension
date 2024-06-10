import React, { useState } from "react";
import { Menu, AlertTriangle, Eye, EyeOff } from "react-feather";
import { useNavigate } from "react-router-dom";
import WalletX from "../../../assets/icons/walletX-Full.png";
import LoginAndLockScreenOptions from "../../../components/LoginAndLockScreenOptions";

import PeekingIllustrations from "../../../../src/components/PeekingIllustrations";

const LockScreen: React.FC = () => {
  const navigate = useNavigate();
  const [enteredPassword, setEnteredPassword] = useState<string>("");
  const [showEnteredPassword, setShowEnteredPassword] =
    useState<boolean>(false);
  const [showPasswordError, setShowPasswordError] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);

  const [showImages, setShowImages] = useState(true);

  const validatePassword = (password: string): boolean => {
    const correctPassword = "correctPassword"; // Replace this with your actual correct password

    return password === correctPassword;
  };

  const handleEnteredPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const password = e.target.value;

    setEnteredPassword(password);
    setShowPasswordError(false);
  };

  const toggleShowEnteredPassword = () => {
    setShowEnteredPassword(!showEnteredPassword);
    if (showEnteredPassword) {
      setShowImages(true);
    } else {
      setShowImages(false);
    }
  };

  const handleUnlockClick = () => {
    if (!validatePassword(enteredPassword)) {
      setShowPasswordError(true);
    } else {
      navigate("/welcome");
    }
  };

  const toggleModal = () => {
    setShowModal(!showModal);
  };

  return (
    <>
      <div className="bg-primary-bg relative h-full w-full px-4 flex flex-col">
        <div className="flex justify-end p-2 mt-4">
          <PeekingIllustrations toggleImages={showImages} />

          <Menu
            onClick={toggleModal}
            size={30}
            className="justify-self-end opacity-80 hover:opacity-100"
          />
          <LoginAndLockScreenOptions
            actionBtnRoute="/sign-out"
            actionBtnTitle="Sign Out"
            showModal={showModal}
            toggleModal={toggleModal}
          />
        </div>

        <div className="mt-28 px-2">
          <img src={WalletX} alt="Logo" />
        </div>

        <div className="w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 flex flex-col gap-4 text-md font-semibold pt-0">
          <div>
            {showPasswordError && (
              <div className=" flex justify-end items-center text-sm gap-1 py-2">
                <AlertTriangle size={16} className="text-red-500 " />
                <span className="text-red-500">Wrong Password</span>
              </div>
            )}
            <div
              className={`flex border-2 rounded-xl pl-3 pr-2 py-5 justify-between items-center ${
                enteredPassword ? "opacity-100" : "opacity-60"
              }`}
            >
              <input
                type={showEnteredPassword ? "text" : "password"}
                placeholder="Password"
                value={enteredPassword}
                onChange={handleEnteredPasswordChange}
                className=" bg-transparent focus:outline-none w-full mr-2 "
              />

              <span
                onClick={toggleShowEnteredPassword}
                className="transition-opacity duration-300"
              >
                {showEnteredPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </span>
            </div>
          </div>
          <button
            onClick={handleUnlockClick}
            className="p-4 w-full duration-200 rounded-[2rem] bg-white text-black hover:bg-opacity-80"
            disabled={enteredPassword === ""}
          >
            Unlock
          </button>
          <button
            onClick={() => navigate("/forgot-password")}
            className="p-4 rounded-[2rem] duration-200 w-full hover:bg-zinc-800 whitespace-nowrap"
          >
            Forgot password?
          </button>
        </div>
      </div>

      <div className="mt-28 px-2">
        <img src={WalletX} alt="Logo" />
      </div>

      <div className="w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 flex flex-col gap-4 text-md font-semibold pt-0">
        <div>
          {showPasswordError && (
            <div className=" flex justify-end items-center text-sm gap-1 py-2">
              <AlertTriangle size={16} className="text-red-500 " />
              <span className="text-red-500">Wrong Password</span>
            </div>
          )}
          <div
            className={`relative rounded-xl backdrop-blur-lg ${
              enteredPassword ? "opacity-100" : "opacity-60"
            }`}
          >
            <input
              type={showEnteredPassword ? "text" : "password"}
              placeholder="Password"
              value={enteredPassword}
              onChange={handleEnteredPasswordChange}
              className="border-2 rounded-xl bg-transparent focus:outline-none w-full py-5 pl-2 pr-10"
              onFocus={() => {
                setShowImages(false);
              }}
              onBlur={() =>
                showEnteredPassword === true
                  ? setShowImages(false)
                  : setShowImages(true)
              }
            />

            <span
              onClick={toggleShowEnteredPassword}
              className="transition-opacity duration-300 absolute top-1/2 -translate-y-1/2 right-4"
            >
              {showEnteredPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </span>
          </div>
        </div>
        <button
          onClick={handleUnlockClick}
          className="p-4 w-full duration-200 rounded-[2rem] bg-white text-black hover:bg-opacity-80"
          disabled={enteredPassword === ""}
        >
          Unlock
        </button>
        <button
          onClick={() => navigate("/forgot-password")}
          className="p-4 rounded-[2rem] duration-200 w-full hover:bg-zinc-800 whitespace-nowrap"
        >
          Forgot password?
        </button>
      </div>
    </>
  );
};

export default LockScreen;
