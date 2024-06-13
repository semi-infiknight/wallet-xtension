import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight } from "react-feather";
import fingerPrint from "../../../assets/fingerPrintblack.svg";
import PageTitle from "../../../../src/components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../../src/constants/Enums";

const Security = () => {
  const [passwordAdded, setPasswordAdded] = useState(false);
  const navigate = useNavigate();

  const checkPassword = () => {
    // check if the user have a password or not
    setPasswordAdded(true);
  };

  // check if the logged in user have a password or not if not then show the update password page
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
            className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg pl-4  pr-2 py-3  w-full`}
          >
            <h1 className="font-medium text-md ">Auto-lock Timer</h1>
            <div className=" flex justify-center items-center">
              <p className="text-gray-300 text-xs">15 minutes</p>
              <ChevronRight />
            </div>
          </Link>
          {passwordAdded ? (
            <div
              onClick={() => {
                navigate("/settings/security/password");
                checkPassword(); // remove this line
              }}
              className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg pl-4  pr-2 py-3  w-full`}
            >
              <h1 className="font-medium text-md ">Add Password</h1>
              <ChevronRight />
            </div>
          ) : (
            <div
              onClick={() => {
                navigate("/settings/security/update-password");
              }}
              className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg pl-4  pr-2 py-3  w-full`}
            >
              <h1 className="font-medium text-md ">Change Password</h1>
              <ChevronRight />
            </div>
          )}
          <div
            className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg pl-4  pr-2 py-3  w-full`}
          >
            <h1 className="font-medium text-md "> Add Passkeys</h1>

            <img className="h-7" src={fingerPrint} alt="finger print added" />
          </div>
        </div>
      </div>
    </>
  );
};

export default Security;
