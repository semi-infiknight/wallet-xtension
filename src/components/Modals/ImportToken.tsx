import { X } from "react-feather";
import Tabs from "../DashboardComponents/Tabs/ImportTokenTabs/Tabs";

type importTokenModalParams = {
  isOpen: boolean;
  onClose: () => any;
};
const ImportToken = ({ isOpen, onClose }: importTokenModalParams) => (
  <div
    className={`fixed inset-0 flex items-start justify-center z-50 p-4 text-md ${
      isOpen ? "" : "hidden"
    }`}
  >
    <div className="fixed inset-0 bg-black opacity-50"></div>
    <div className="bg-neutral-900 h-full w-96  rounded-lg shadow-lg relative">
      <div className="relative flex justify-center mb-5 px-4 pt-3">
        <div className="font-bold m-auto">Import tokens</div>
        <button
          className="absolute right-2 hover:opacity-70 text-xl"
          onClick={() => {
            onClose();
          }}
        >
          <X style={{ color: "#FFFFFF", fill: "#FFFFFF" }} />
        </button>
      </div>

      <Tabs />
    </div>
  </div>
);

export default ImportToken;
