import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Copy,
  Edit2,
  MoreVertical,
  Maximize,
  ExternalLink,
  X,
} from "react-feather";
import { useRecoilValue } from "recoil";
import { useNavigate } from "react-router-dom";
import {
  generateAddressIcon,
  copyToClipboard,
  getExplorerAddressUrl,
  getItemFromStorage,
  getShortDisplayString,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import { PAGE_TITLE_BUTTON_TYPE, STORAGE_KEYS } from "../constants/Enums";
import { supportedChainsState } from "../state/SupportedChainsState";
import PageTitle from "../components/PageTitle";
import { Button } from "../components/ui/button";

interface ModalOption {
  icon: React.ElementType;
  text: string;
  onClick: () => void;
}

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => (
  <div className="flex items-center border border-gray-300 rounded-lg my-4 p-2 text-sm">
    <Search className="h-5 mx-auto my-auto opacity-60" />
    <input
      type="text"
      placeholder="Search..."
      className="w-full focus:outline-none pl-1 bg-transparent"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

interface ModalContentProps {
  options: ModalOption[];
  explorerUrl: string;
}

const ModalContent: React.FC<ModalContentProps> = ({
  options,
  explorerUrl,
}) => (
  <div
    className="absolute top-8 right-4 flex flex-col text-sm p-2 gap-1 rounded-xl shadow-xl bg-card-bg border-2 border-black z-50"
    onClick={(e) => e.stopPropagation()}
  >
    {options.map(({ icon: Icon, text, onClick }, index) => (
      <button
        key={index}
        className="group flex w-full justify-start items-center gap-2 hover:bg-card-bg2 px-3 py-2 rounded-lg"
        onClick={onClick}
      >
        <Icon size={16} className="group-hover:scale-110" />
        <span>{text}</span>
      </button>
    ))}
    <hr className="border border-neutral-500 my-1 w-[95%] mx-auto" />
    <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
      <button className="group flex w-full justify-start items-center gap-2 hover:bg-card-bg2 px-3 py-2 rounded-lg">
        <ExternalLink size={16} className="group-hover:scale-110" />
        <span>Explorer</span>
      </button>
    </a>
  </div>
);

interface AddressCardProps {
  name: string;
  address: string;
  showModal: boolean;
  toggleModal: (e: React.MouseEvent) => void;
  modalOptions: ModalOption[];
  explorerUrl: string;
}

const AddressCard: React.FC<AddressCardProps> = ({
  name,
  address,
  showModal,
  toggleModal,
  modalOptions,
  explorerUrl,
}) => (
  <div className="flex relative gap-4 items-center cursor-pointer bg-card-bg p-1 px-2 rounded-xl">
    <img
      className="w-10 rounded-full object-cover border-2"
      src={generateAddressIcon(address)}
      alt="profile icon"
    />
    <div className="flex flex-col flex-grow">
      <p className="text-center w-fit max-w-[200px] truncate mb-1">{name}</p>
      <p className="text-sm">{getShortDisplayString(address)}</p>
    </div>
    <MoreVertical size={16} onClick={toggleModal} />
    {showModal && (
      <ModalContent options={modalOptions} explorerUrl={explorerUrl} />
    )}
  </div>
);

interface RenameModalProps {
  name: string;
  address: string;
  onClose: () => void;
  onRename: (value: string) => void;
  onUpdate: () => void;
}

const RenameModal: React.FC<RenameModalProps> = ({
  name,
  address,
  onClose,
  onRename,
  onUpdate,
}) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
    <div className="flex flex-col gap-3 p-4 w-[85%] justify-center items-center rounded-xl shadow-lg bg-secondary-bg">
      <div className="relative w-full text-center">
        <span className="text-md font-bold text-neutral-200">Add Address</span>
        <button className="absolute right-0 hover:opacity-70" onClick={onClose}>
          <X style={{ color: "#FFFFFF", fill: "#FFFFFF" }} />
        </button>
      </div>
      <img
        src={generateAddressIcon(address)}
        alt="AddressIcon"
        className="h-20 rounded-2xl border-2 border-neutral-200"
      />
      <input
        onChange={(e) => onRename(e.target.value)}
        className="rounded-md text-md text-center px-2 pt-2 focus:outline-none bg-transparent text-neutral-300"
        type="text"
        placeholder={name || "Enter a name"}
        maxLength={15}
      />
      <p className="w-full text-neutral-500 font-semibold text-center text-sm">
        {getShortDisplayString(address)}
      </p>
      <Button
        onClick={onUpdate}
        disabled={!name}
        className="group w-full transition-transform bg-card-bg2 hover:bg-card-bg2"
      >
        <span className="group-hover:scale-105">Update</span>
      </Button>
    </div>
  </div>
);

const SelectAnAddress: React.FC = () => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [name, setName] = useState<string>("sandeep");
  const [reName, setReName] = useState<string>("");
  const [showRenamebox, setShowRenamebox] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [explorerUrl, setExplorerUrl] = useState<string>("");

  const { smartAccountAddress } = useConfig();
  const navigate = useNavigate();
  const chains = useRecoilValue(supportedChainsState);

  const handleRename = useCallback(() => {
    setShowRenamebox(true);
    setShowModal(false);
  }, []);

  const modalOptions: ModalOption[] = [
    { icon: Edit2, text: "Rename Address", onClick: handleRename },
    {
      icon: Maximize,
      text: "View QR Code",
      onClick: () => navigate("/dashboard/receive"),
    },
    {
      icon: Copy,
      text: "Copy Address",
      onClick: () => copyToClipboard(smartAccountAddress),
    },
  ];

  useEffect(() => {
    const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);

    setExplorerUrl(
      getExplorerAddressUrl(chainIDFromStorage, smartAccountAddress, chains),
    );
  }, [smartAccountAddress, chains]);

  const closeModal = useCallback(() => setShowModal(false), []);
  const toggleModal = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setShowModal((prev) => !prev);
  }, []);

  const handleUpdateName = useCallback(() => {
    if (reName) {
      setName(reName);
      setShowRenamebox(false);
    }
  }, [reName]);

  return (
    <div className="h-full" onClick={closeModal}>
      <PageTitle
        title="Wallets"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
        rightDestinationRoute="/dashboard"
      />

      <div className="px-2">
        <SearchBar value={searchValue} onChange={setSearchValue} />
        <AddressCard
          name={name}
          address={smartAccountAddress}
          showModal={showModal}
          toggleModal={toggleModal}
          modalOptions={modalOptions}
          explorerUrl={explorerUrl}
        />
        {showRenamebox && (
          <RenameModal
            name={name}
            address={smartAccountAddress}
            onClose={() => setShowRenamebox(false)}
            onRename={setReName}
            onUpdate={handleUpdateName}
          />
        )}
      </div>
    </div>
  );
};

export default SelectAnAddress;
