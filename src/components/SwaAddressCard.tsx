import React, { useState, useEffect } from "react";
import { MoreVertical } from "react-feather";
import { AnimatePresence, motion } from "framer-motion";

import { getShortDisplayString, getItemFromStorage } from "../utils/helper";
import Web3AvatarComponent from "../components/Web3AvatarComponent";
import { STORAGE_KEYS } from "../constants/Enums";
import ManageSmartAddress from "./Modals/ManageSmartAddress";

interface SmartAccountAddressCardProps {
  name: string;
  address: string;
  explorerUrl: string;
  from?: string;
  isActive: boolean;
  setActiveModal: (address: string | null) => void;
  modalRef: React.RefObject<HTMLDivElement>;
}

const SwaAddressCard = ({
  name,
  address,
  explorerUrl,
  from,
  isActive,
  setActiveModal,
  modalRef,
}: SmartAccountAddressCardProps) => {
  const [showManageSmartAddressModal, setShowManageSmartAddressModal] =
    useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const selectedAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

  const openManageSmartAddressModal = (e: any) => {
    e.stopPropagation();
    setActiveModal(address);
    setShowManageSmartAddressModal(true);
  };

  const showStatus = () => {
    if (selectedAddress === address) {
      return (
        <motion.div
          className="absolute w-4 h-4 bottom-0 right-0 bg-green-500 rounded-full border-2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ duration: 0.1 }}
        />
      );
    }

    if (showLoader && selectedAddress !== address) {
      return (
        <motion.div className="absolute w-4 h-4 bottom-0 right-0 bg-yellow-500 rounded-full border-2 animate-pulse duration-500" />
      );
    }

    return null;
  };

  useEffect(() => {
    setShowLoader(false);
  }, [selectedAddress]);

  return (
    <div
      onClick={(e) => showManageSmartAddressModal && e.stopPropagation()}
      className="relative "
    >
      <div
        className="flex relative gap-4 items-center bg-card-bg p-1 px-2 rounded-xl"
        onClick={() => {
          if (from !== "/setting/edit-account") {
            setShowLoader(true);
          }
        }}
        style={{
          cursor: from === "/setting/edit-account" ? "default" : "pointer",
        }}
      >
        <div className="w-10 h-10 relative ">
          <Web3AvatarComponent address={address} className="w-full h-full" />
          <AnimatePresence>{showStatus()}</AnimatePresence>
        </div>
        <div className="flex flex-col flex-grow">
          <p className="text-center w-fit max-w-[200px] truncate">{name}</p>
          <p className="text-sm text-gray-400">
            {getShortDisplayString(address)}
          </p>
        </div>
        <div>
          <MoreVertical
            size={16}
            onClick={(e) => openManageSmartAddressModal(e)}
            className={`h-8 w-8 p-1 hover:bg-card-bg2 rounded-full transition-colors duration-500 cursor-pointer ${
              isActive ? "bg-card-bg2" : ""
            }`}
          />
        </div>
      </div>
      {isActive && (
        <ManageSmartAddress
          isOpen={showManageSmartAddressModal}
          onClose={() => {
            setShowManageSmartAddressModal(false);
            setActiveModal(null);
          }}
          address={address}
          explorerUrl={explorerUrl}
          name={name}
          modalRef={modalRef}
        />
      )}
    </div>
  );
};

export default SwaAddressCard;
