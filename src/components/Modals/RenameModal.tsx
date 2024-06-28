import React from "react";
import { X } from "react-feather";
import { Button } from "../ui/button";
import { generateAddressIcon, getShortDisplayString } from "../../utils/helper";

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

export default RenameModal;
