import { useEffect, useRef } from "react";
import { Search } from "react-feather";
import SelectAsset from "./AssetSelectionComponents/Tabs/Tabs";
import { log } from "../utils/helper";

type searchTokenPara = {
  isOpen: boolean;
  onClose: (key: string) => any;
  uid: string;
};

const AssetSelectionDrawer = ({ isOpen, onClose, uid }: searchTokenPara) => {
  const drawer = useRef(null);

  useEffect(() => {
    const closeDrawerOnOutsideClick = (e: any) => {
      if (!(drawer.current as any).contains(e.target)) {
        onClose(uid);
        log("this means it is outside drawer", drawer, "error");
      }
    };

    document.addEventListener("mousedown", closeDrawerOnOutsideClick);

    return () => {
      document.removeEventListener("mousedown", closeDrawerOnOutsideClick);
    };
  });

  return (
    <div
      ref={drawer}
      className={`${
        isOpen ? "bottom-0" : " translate-y-full"
      } ${uid}  fixed bottom-0 left-1/2 translate-x-[-50%]  w-[350px] h-[455px] bg-slate-900 border-gray-300 text-white border rounded-t-3xl rounded-b-lg mt-10  py-5 transition duration-500  transform z-50 `}
    >
      <h1
        // onClick={() => onClose(uid)}
        className="text-center font-semibold text-xl"
      >
        Select Asset
      </h1>

      {/* SEARCH BOX  */}
      <div className="px-4">
        <div className="flex items-center max-w-[95%] mx-auto border border-gray-300 rounded-lg my-4 p-2">
          <button className="min-w-fit  pr-1 opacity-60">
            <Search className="h-5 mx-auto my-auto" />
          </button>
          <input
            type="text"
            placeholder="Search..."
            className="w-full focus:outline-none pl-1 bg-transparent"
            value=""
            onChange={() => {
              log("Nothing happens on search asset", {});
            }}
            //   onFocus={handleFocus}
          />
        </div>
      </div>

      {/* Tabs for token and nft selection  */}
      <SelectAsset onClose={() => onClose(uid)} uid={uid} />
    </div>
  );
};

export default AssetSelectionDrawer;
