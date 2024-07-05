import React, { useState, useCallback } from "react";
import {
  Copy,
  Edit2,
  MoreVertical,
  Maximize,
  ExternalLink,
} from "react-feather";
import { useNavigate } from "react-router-dom";
import { copyToClipboard, getShortDisplayString } from "../utils/helper";
import Web3AvatarComponent from "../components/Web3AvatarComponent";
import RenameModal from "../components/Modals/RenameModal";

interface ModalOption {
  icon: React.ElementType;
  text: string;
  onClick: () => void;
}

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

interface SwaAddressCardProps {
  name: string;
  address: string;
  explorerUrl: string;
  onNameChange: (newName: string) => void;
}

const SwaAddressCard: React.FC<SwaAddressCardProps> = ({
  name,
  address,
  explorerUrl,
  onNameChange,
}) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showRenameModal, setShowRenameModal] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleRename = useCallback(() => {
    setShowRenameModal(true);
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
      onClick: () => copyToClipboard(address),
    },
  ];

  const toggleModal = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setShowModal((prev) => !prev);
  }, []);

  const handleUpdateName = useCallback(
    (newName: string) => {
      onNameChange(newName);
      setShowRenameModal(false);
    },
    [onNameChange],
  );

  return (
    <div className="flex relative gap-4 items-center cursor-pointer bg-card-bg p-1 px-2 rounded-xl">
      <Web3AvatarComponent address={address} className="w-10 h-10" />
      <div className="flex flex-col flex-grow">
        <p className="text-center w-fit max-w-[200px] truncate mb-1">{name}</p>
        <p className="text-sm">{getShortDisplayString(address)}</p>
      </div>
      <MoreVertical size={16} onClick={toggleModal} />
      {showModal && (
        <ModalContent options={modalOptions} explorerUrl={explorerUrl} />
      )}
      {showRenameModal && (
        <RenameModal
          name={name}
          address={address}
          onClose={() => setShowRenameModal(false)}
          onRename={handleUpdateName}
          onUpdate={() => handleUpdateName(name)}
        />
      )}
    </div>
  );
};

export default SwaAddressCard;
