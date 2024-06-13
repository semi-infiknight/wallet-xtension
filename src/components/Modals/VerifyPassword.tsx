import React from "react";
import { useNavigate } from "react-router-dom";

interface VerifyPasswordProps {
  isModalOpen: boolean;
  onClose: (_isPassValid: boolean) => void;
}

const VerifyPassword = ({ isModalOpen, onClose }: VerifyPasswordProps) => {
  const navigate = useNavigate();

  return (
    <>
      {isModalOpen && (
        <div className="fixed top-0 w-full h-full  bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div className=" flex flex-col gap-3 p-4 w-[90%]  justify-center items-center  rounded-xl shadow-lg bg-secondary-bg ">
            Verify Password
            <button
              onClick={() => {
                onClose(true);
                navigate("/");
              }}
            >
              Valid
            </button>
            <button onClick={() => onClose(false)}>Invalid</button>
          </div>
        </div>
      )}
    </>
  );
};

export default VerifyPassword;
