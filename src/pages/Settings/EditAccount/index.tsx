import React from "react";
import { ChevronRight } from "react-feather";
import { useNavigate } from "react-router";
import { generateAddressIcon } from "../../../utils/helper";
import { useConfig } from "../../../context/ConfigProvider";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import PageTitle from "../../../components/PageTitle";

const editAccountOptions = [
  {
    title: "Wallet Name",
    navigate: "",
  },
  {
    title: "Smart Addresses",
    navigate: "",
  },
  {
    title: "Secret Recovery Phrase",
    navigate: "/setting/edit-account/recovery/warning-page",
  },
  {
    title: "DApp Connection Settings",
    navigate: "/setting/edit-account/transaction-setting",
  },
  {
    title: "Theme",
    navigate: "",
  },
];

const EditAccount = () => {
  const { smartAccountAddress } = useConfig();

  const navigate = useNavigate();

  return (
    <div>
      <PageTitle
        title="Account"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        leftDestinationRoute="/dashboard/settings"
      />
      <img
        className="h-16 w-16 mx-auto my-4 aspect-square rounded-full object-scale-down  border-2"
        src={generateAddressIcon(smartAccountAddress)}
        alt="profile icon"
      />

      <div className="px-2">
        {editAccountOptions.map((option, index) => (
          <div
            key={index}
            onClick={() => navigate(option.navigate)}
            className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg px-2 py-3  w-full`}
          >
            <div className="w-[80%] px-2 my-auto">
              <h1 className="font-medium text-md ">{option.title}</h1>
            </div>
            <div className=" flex justify-end items-center w-[13%] text-xl font-semibold text-gray-300">
              <ChevronRight />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EditAccount;
