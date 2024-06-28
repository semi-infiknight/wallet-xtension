import { useState, useEffect } from "react";
import {
  Search,
  Copy,
  Edit2,
  MoreVertical,
  Maximize,
  ExternalLink,
} from "react-feather";
import { useRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import {
  generateAddressIcon,
  copyToClipboard,
  getExplorerAddressUrl,
  getItemFromStorage,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import { PAGE_TITLE_BUTTON_TYPE, STORAGE_KEYS } from "../constants/Enums";
import { supportedChainsState } from "../state/SupportedChainsState";
import PageTitle from "../components/PageTitle";

const SelectAnAddress = () => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [name, setName] = useState<string>("sandeep");
  const [showRenamebox, setShowRenamebox] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);

  const { smartAccountAddress } = useConfig();

  const [explorerUrl, setExplorerUrl] = useState<string>("");

  const stopPropagation = (event: React.MouseEvent) => {
    event.stopPropagation();
  };
  const navigate = useNavigate();
  const [Chains] = useRecoilState(supportedChainsState);

  const handleRename = () => {
    setShowRenamebox(true);
    setShowModal(false);
  };

  const modalOptions = [
    { icon: Edit2, text: "Rename Address", onClick: handleRename },
    {
      icon: Maximize,
      text: "View QR Code",
      onClick: () => {
        navigate("/dashboard/receive");
      },
    },
    {
      icon: Copy,
      text: "Copy Address",
      onClick: () => copyToClipboard(smartAccountAddress),
    },
  ];

  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);

  useEffect(() => {
    setExplorerUrl(
      getExplorerAddressUrl(chainIDFromStorage, smartAccountAddress, Chains),
    );
  }, []);

  return (
    <div
      className="h-full"
      onClick={() => {
        if (showModal) {
          setShowModal(false);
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
          <button className="min-w-fit pr-1 opacity-60">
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

        <div className="flex relative gap-4 items-center cursor-pointer bg-card-bg p-1 px-2 rounded-xl ">
          <img
            className="w-10 rounded-full object-cover border-2"
            src={generateAddressIcon(smartAccountAddress)}
            alt="profile icon"
          />
          <div className="flex flex-col flex-grow">
            {showRenamebox ? (
              <input
                type="text"
                className="w-full pl-1 bg-transparent focus:outline-none border-b border-background mb-2 "
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            ) : (
              <p className="text-center w-fit max-w-[200px] truncate mb-1">
                {name}
              </p>
            )}
            <p className="text-sm">0x1234...5678</p>
          </div>

          <MoreVertical
            size={16}
            onClick={(e) => {
              e.stopPropagation();
              setShowModal(!showModal);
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
                  onClick={(e) => {
                    e.stopPropagation();
                    onClick();
                  }}
                >
                  <Icon size={16} className="group-hover:scale-110" />
                  <span>{text}</span>
                </button>
              ))}
              <hr className="border border-neutral-500  my-1 w-[95%] mx-auto" />

              <a href={explorerUrl} target="_blank">
                <button className="group flex w-full justify-start items-center gap-2 hover:bg-card-bg2 px-3 py-2 rounded-lg">
                  <ExternalLink size={16} className="group-hover:scale-110" />
                  <span>Explorer</span>
                </button>
              </a>
            </div>
          )}
        </div>

        {showRenamebox && (
          <button
            onClick={() => setShowRenamebox(false)}
            className="w-full bg-green-500 text-white rounded-lg py-1 mt-4"
          >
            Update
          </button>
        )}
      </div>
    </div>
  );
};

export default SelectAnAddress;
