import { useState } from "react";
import { ChevronRight, Edit2 } from "react-feather";
import { useNavigate } from "react-router";
import { generateAddressIcon } from "../../../utils/helper";
import { useConfig } from "../../../context/ConfigProvider";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import PageTitle from "../../../components/PageTitle";
import ThemeModal from "../../../components/Modals/ThemeModal";
import RenameModal from "../../../components/Modals/RenameModal";

const EditAccount = () => {
  const [showRenamebox, setShowRenamebox] = useState(false);
  const { smartAccountAddress } = useConfig();
  const [name, setName] = useState<string>("sandeep");
  const [reName, setReName] = useState<string>("");
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);

  const handleUpdateName = () => {
    setName(reName);
    setShowRenamebox(false);
  };

  const navigate = useNavigate();

  const editAccountOptions = [
    {
      title: name,
      navigate: "",
      onclick: () => setShowRenamebox(true),
    },
    {
      title: "Smart Addresses",
      navigate: "",
    },
    {
      title: "Secret Recovery Phrase",
      navigate: "/setting/edit-account/recovery/warning-page",
    },
    {
      title: "DApp Connection Settings",
      navigate: "/setting/edit-account/transaction-setting",
    },
    {
      title: "Theme",
      navigate: "",
      onclick: () => setShowThemeModal(true),
    },
  ];

  return (
    <div className="h-full">
      <PageTitle
        title="Account"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        leftDestinationRoute="/dashboard/settings"
      />
      <img
        className="h-16 w-16 mx-auto my-4 aspect-square rounded-full object-scale-down  border-2"
        src={generateAddressIcon(smartAccountAddress)}
        alt="profile icon"
      />

      <div className="px-2">
        {editAccountOptions.map((option, index) => (
          <div
            key={index}
            onClick={
              index === 0 || index === 4
                ? option.onclick
                : () => navigate(option.navigate)
            }
            className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg px-2 py-3  w-full`}
          >
            <div className="w-[80%] px-2 my-auto">
              <h1 className="font-medium text-md ">{option.title}</h1>
            </div>
            <div className=" flex justify-end items-center w-[13%] text-xl font-semibold text-gray-300">
              {index === 0 ? <Edit2 className="h-6 pr-1" /> : <ChevronRight />}
            </div>
          </div>
        ))}
      </div>

      {showRenamebox && (
        <RenameModal
          name={name}
          address={smartAccountAddress}
          onClose={() => setShowRenamebox(false)}
          onRename={setReName}
          onUpdate={handleUpdateName}
        />
      )}

      <ThemeModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
      />
    </div>
  );
};

export default EditAccount;
