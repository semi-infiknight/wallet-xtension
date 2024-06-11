import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "react-feather";
import { DeviceType } from "../../constants/Types";
import { DEVICE_AUTH_TYPE } from "../../constants/Enums";

interface DropDownProps {
  listOfWallets: DeviceType[];
  setSelectedWallet: React.Dispatch<React.SetStateAction<DeviceType>>;
}

const dropdownVariants = {
  open: { height: "auto" },
  closed: { height: 0 },
};

const DropDown: React.FC<DropDownProps> = ({
  listOfWallets,
  setSelectedWallet,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<DeviceType | null>(null);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (option: DeviceType) => {
    setSelectedOption(option);
    setSelectedWallet(option);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full">
      <AnimatePresence>
        <button
          onClick={toggleDropdown}
          className={`text-white bg-card-bg hover:bg-card-bg2 font-medium text-md rounded-lg  px-5 py-2.5 text-center flex justify-between items-center w-[102%] -ml-1 ${
            isOpen === true && "rounded-b-none"
          } `}
          type="button"
        >
          <span>{selectedOption?.name || "Select a wallet"}</span>
          <ChevronDown />
        </button>

        <motion.div
          variants={dropdownVariants}
          animate={isOpen ? "open" : "closed"}
          initial="closed"
          exit="closed"
          transition={{ duration: 0.3 }}
          className={`z-10 absolute bg-card-bg divide-y divide-gray-100 rounded-b-lg shadow overflow-y-scroll dropdown-scrollbar  w-[102%] h-fit -ml-1 ${
            selectedOption?.authType === DEVICE_AUTH_TYPE.PASSKEY
              ? "max-h-[8em]"
              : "max-h-[13em]"
          }`}
        >
          <ul className="py-2 text-sm text-gray-700 dark:text-gray-200">
            {listOfWallets.map((wallet, index) => (
              <li key={index}>
                <a
                  href="#"
                  className="block px-4 py-2 hover:bg-card-bg2  text-white"
                  onClick={() => handleOptionClick(wallet)}
                >
                  {wallet.name}
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default DropDown;
