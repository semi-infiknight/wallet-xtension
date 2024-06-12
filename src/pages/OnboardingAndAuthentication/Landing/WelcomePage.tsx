import React from "react";
import { X } from "react-feather";
import { useNavigate } from "react-router-dom";
import checkBadge from "../../../assets/checkBadge.svg";

const WelcomePage = () => {
  const navigate = useNavigate();

  return (
    <>
      <div className="bg-black h-full w-full flex flex-col justify-between px-4">
        <X
          size={30}
          className=" place-self-end opacity-80 hover:opacity-100 mt-4"
        />
        <div>
          <div className="w-[90%] max-w-[30rem] flex flex-col items-center mx-auto mb-4 ">
            <img src={checkBadge} className="h-32" alt="" />
            <div className="text-white text-center text-xl font-semibold mb-10">
              Your wallet is ready!
            </div>
            <div className="text-white text-center  mt-5">
              Do Gasless transactions, earn rewards on user dashboard.
            </div>
          </div>
          <div className="flex flex-col gap-4 w-full text-md font-semibold p-6 pt-0">
            <button
              onClick={() => navigate("/welcome")}
              className="p-4 w-full duration-200 rounded-[2rem] bg-white text-black hover:bg-opacity-80"
            >
              Checkout User Dashboard
            </button>
            <button className="p-4 rounded-[2rem] duration-200 w-full hover:bg-zinc-800 whitespace-nowrap">
              I'll do it later
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default WelcomePage;
