import React from "react";
import { useNavigate } from "react-router-dom";
import warning from "../../../assets/signoutWarning.svg";

const SignOut = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1); // Navigate to the previous URL in the browser history
  };

  return (
    <>
      <div className="bg-primary-bg relative h-full w-full px-4 flex flex-col justify-end">
        <div className="flex flex-col h-full justify-between">
          <div className="w-[90%] max-w-[30rem] flex flex-col items-center mx-auto mb-4 mt-10">
            <img src={warning} className="h-32 my-5" alt="" />
            <div className="text-white text-center text-lg font-semibold mb-5">
              Sign out of WalletX
            </div>
            <div className="text-gray-400 text-center  mt-5">
              Before signing out, make sure you have backed up your recovery
              phrase.
              {/* Replace the link below with the proper article link  */}
              <a
                href="https://getwalletx.medium.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="text-blue-600 ml-2"
              >
                Learn more
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-4 w-full text-md font-semibold p-6 pt-0">
            <button
              onClick={() => navigate("/forgot-password")}
              className="p-4 w-full duration-200 rounded-[2rem] text-white bg-red-600 hover:bg-opacity-80"
            >
              Sign out now
            </button>
            <button
              onClick={() => handleGoBack()}
              className="p-4 rounded-[2rem] duration-200 w-full hover:bg-zinc-800 whitespace-nowrap"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SignOut;
