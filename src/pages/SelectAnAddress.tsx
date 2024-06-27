import { useState } from "react";
import { Search, Copy, Edit2, MoreVertical } from "react-feather";
import { useConfig } from "../context/ConfigProvider";
import { PAGE_TITLE_BUTTON_TYPE } from "../constants/Enums";
import { generateAddressIcon, copyToClipboard } from "../utils/helper";
import PageTitle from "../components/PageTitle";

const SelectAnAddress = () => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [showModal, setShowModal] = useState<boolean>(false);
  const { smartAccountAddress } = useConfig();

  const stopPropagation = (event: any) => {
    event.stopPropagation();
  };

  const modalOptions = [
    { icon: Edit2, text: "Rename Address", onClick: null },
    { icon: Edit2, text: "View QR Code", onClick: null },
    {
      icon: Copy,
      text: "Copy Address",
      onClick: () => copyToClipboard(smartAccountAddress),
    },
    {
      icon: Copy,
      text: "Explorer",
      onClick: () => copyToClipboard(smartAccountAddress),
    },
  ];

  return (
    <div
      className="h-full"
      onClick={() => {
        if (!showModal) {
          setShowModal(true);
        }
      }}
    >
      <PageTitle
        title="Wallets"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
        rightDestinationRoute="/dashboard"
      />

      <div className="px-2">
        <div className="flex items-center border border-gray-300 rounded-lg my-4 p-2 text-sm">
          <button className="min-w-fit  pr-1 opacity-60">
            <Search className="h-5 mx-auto my-auto" />
          </button>
          <input
            type="text"
            placeholder="Search..."
            className="w-full focus:outline-none pl-1 bg-transparent"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div>

        <div className="flex relative gap-4 items-center cursor-pointer ">
          <img
            className=" w-10 rounded-full object-cover  border-2"
            src={generateAddressIcon(smartAccountAddress)}
            alt="profile icon"
          />
          <div className="flex flex-col flex-grow">
            <p className="text-center w-fit max-w-[200px] truncate">name</p>
            <p className="text-sm">0x1234...5678</p>
          </div>

          <MoreVertical
            size={16}
            onClick={() => {
              if (!showModal) {
                setShowModal(true);
              }
            }}
          />

          {showModal && (
            <div
              className="absolute top-8 right-4 flex flex-col text-sm p-2 gap-1 rounded-xl shadow-xl bg-card-bg border-2 border-black z-50"
              onClick={stopPropagation}
            >
              {modalOptions.map(({ icon: Icon, text, onClick }, index) => (
                <button
                  key={index}
                  className="group flex w-full justify-start items-center gap-2 hover:bg-card-bg2 px-3 py-2 rounded-lg"
                  onClick={() => onClick}
                >
                  <Icon size={16} className="group-hover:scale-110" />
                  <span>{text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectAnAddress;
