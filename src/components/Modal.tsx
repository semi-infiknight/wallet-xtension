import { copyToClipboard } from "../utils/helper";
import { Button } from "./ui/button";

type removeModal = {
  onCancel: () => void;
  onRemove: () => void;
  isOpen: boolean;
  message: string;
  actionBtnName: string;
  type?: string;
};

const RemoveModal = ({
  onCancel,
  onRemove,
  isOpen,
  message,
  actionBtnName,
  type,
}: removeModal) => (
  <div
    className={`text-md fixed inset-0 flex items-center justify-center z-50  ${
      isOpen ? "" : "hidden"
    }`}
  >
    <div className=" absolute w-full h-full bg-gray-900 opacity-70   "></div>

    <div className="bg-primary-bg text-sm tracking-wide max-w-[85%] mx-auto rounded-lg shadow-lg z-50 border-2 border-white border-opacity-80 text-white px-3 py-2">
      <div className="text-center py-4 px-2 ">
        {type === "mnemonic" ? (
          <div className="flex flex-wrap gap-2 justify-between">
            {message?.split(" ").map((mnemonic, index) => (
              <span className="bg-blue-100 text-primary text-xs font-medium me-2 py-0.5 rounded px-2">
                {`${index + 1}. ${mnemonic}`}
              </span>
            ))}
            <Button
              onClick={() => {
                copyToClipboard(message, "Copied to clipboard");
              }}
              className="w-full bg-card-bg2 hover:bg-black mt-2"
            >
              Copy to clipboard
            </Button>
          </div>
        ) : (
          <p className="text-md font-semibold">{message}</p>
        )}
        <div className=" flex gap-5 justify-center item-center mt-5 ">
          <Button
            onClick={() => {
              onCancel();
            }}
            variant={"secondary"}
            size={"lg"}
          >
            Cancel
          </Button>
          {actionBtnName !== "" && (
            <Button
              onClick={() => {
                onRemove();
              }}
              variant={"destructive"}
              size={"lg"}
            >
              {actionBtnName}
            </Button>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default RemoveModal;
