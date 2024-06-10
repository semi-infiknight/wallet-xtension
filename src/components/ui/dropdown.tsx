import React, { useState } from "react";
import { ChevronDown } from "react-feather";
import { DeviceType } from "../../../src/constants/Types";

interface DropDownProps {
  listOfWallets: DeviceType[];
  setSelectedWallet: React.Dispatch<React.SetStateAction<DeviceType>>;
}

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

      {isOpen && (
        <div className="z-10 absolute bg-card-bg divide-y divide-gray-100 rounded-b-lg shadow   w-[102%] h-fit -ml-1">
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
        </div>
      )}
    </div>
  );
};

export default DropDown;
