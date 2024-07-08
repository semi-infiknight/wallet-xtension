import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  forwardRef,
} from "react";
import {
  Copy,
  Edit2,
  MoreVertical,
  Maximize,
  ExternalLink,
} from "react-feather";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BeatLoader } from "react-spinners";

import {
  copyToClipboard,
  getShortDisplayString,
  getItemFromStorage,
  getCoinBalance,
} from "../utils/helper";
import Web3AvatarComponent from "../components/Web3AvatarComponent";
import RenameModal from "../components/Modals/RenameModal";
import { STORAGE_KEYS } from "../constants/Enums";
import { useConfig } from "../context/ConfigProvider";

interface ModalOption {
  icon: React.ElementType;
  text: string;
  onClick: () => void;
}

interface ModalContentProps {
  options: ModalOption[];
  explorerUrl: string;
}

const ModalContent = forwardRef<HTMLDivElement, ModalContentProps>(
  ({ options, explorerUrl }, ref) => (
    <motion.div
      ref={ref}
      className="absolute top-8 right-4 flex flex-col text-sm p-2 gap-1 rounded-xl shadow-xl bg-card-bg border-2 border-black z-50"
      onClick={(e) => e.stopPropagation()}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ duration: 0.2 }}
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
    </motion.div>
  ),
);

interface SwaAddressCardProps {
  name: string;
  address: string;
  explorerUrl: string;
  onNameChange: (newName: string) => void;
  from?: string;
}

const SwaAddressCard: React.FC<SwaAddressCardProps> = ({
  name,
  address,
  explorerUrl,
  onNameChange,
  from,
}) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showRenameModal, setShowRenameModal] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [balance, setBalance] = useState<any>(null);
  const selectedAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { provider } = useConfig();

  const handleRename = useCallback(() => {
    setShowRenameModal(true);
    setShowModal(false);
  }, []);

  const modalOptions: ModalOption[] = [
    { icon: Edit2, text: "Rename Address", onClick: handleRename },
    {
      icon: Maximize,
      text: "View QR Code",
      onClick: () =>
        navigate("/dashboard/receive", {
          state: { address, from: "/dashboard/select-an-address" },
        }),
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

  const showStatus = () => {
    if (selectedAddress === address) {
      return (
        <motion.div
          className="absolute w-4 h-4 bottom-0 right-0 bg-green-500 rounded-full border-2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ duration: 0.5 }}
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
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        modalContentRef.current &&
        !modalContentRef.current.contains(event.target as Node)
      ) {
        setShowModal(false);
      }
    };

    if (showModal) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showModal]);

  const coinBalance = async () => {
    setBalance(await getCoinBalance(address, provider));
  };

  const redirectToDashboard = () => {
    const timeout = setTimeout(() => {
      navigate("/dashboard");
      clearTimeout(timeout);
    }, 1500);
  };

  useEffect(() => {
    setShowLoader(false);
  }, [selectedAddress]);

  useEffect(() => {
    if (address && provider) {
      coinBalance();
    }
  }, [address, provider]);

  return (
    <div
      className="flex relative gap-4 items-center bg-card-bg py-2 px-2 rounded-xl"
      onClick={() => {
        if (from !== "/setting/edit-account") {
          setShowLoader(true);
          redirectToDashboard();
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
      <div className="flex flex-col flex-grow h-full gap-1 ">
        <p className="text-center w-fit max-w-[70%] truncate text-ellipsis">
          {name}
        </p>
        <p className="text-sm text-gray-400">
          {getShortDisplayString(address)}
        </p>
      </div>
      <div className="flex flex-col h-full w-fit gap-1">
        <MoreVertical
          size={16}
          onClick={toggleModal}
          className=" h-8 w-8 p-1 hover:bg-card-bg2 rounded-full transition-colors duration-500 cursor-pointer rotate-90 self-end"
        />
        <AnimatePresence>
          {showModal && (
            <ModalContent
              options={modalOptions}
              explorerUrl={explorerUrl}
              ref={modalContentRef}
            />
          )}
        </AnimatePresence>
        {showRenameModal && (
          <RenameModal
            name={name}
            address={address}
            onClose={() => setShowRenameModal(false)}
            onRename={handleUpdateName}
            onUpdate={() => handleUpdateName(name)}
          />
        )}
        <div className="pr-1 text-[1rem] w-full">
          {balance === null ? (
            <BeatLoader size={5} loading={true} color="#ffffff" />
          ) : (
            Number(balance).toFixed(4)
          )}
        </div>
      </div>
    </div>
  );
};

export default SwaAddressCard;
