import { useEffect, useState } from "react";
import { ChevronRight, Edit2 } from "react-feather";
import { useNavigate } from "react-router";
import { useConfig } from "../../../context/ConfigProvider";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import { UserSettingsType } from "../../../constants/Types";
import PageTitle from "../../../components/PageTitle";
import ThemeModal from "../../../components/Modals/ThemeModal";
import Web3AvatarComponent from "../../../components/Web3AvatarComponent";
import {
  getUserSettingsData,
  setUserSettingsData,
  log,
} from "../../../utils/helper";
import RenameSmartAddress from "../../../components/Modals/RenameSmartAddress";

const EditAccount = () => {
  const [showRenamebox, setShowRenamebox] = useState(false);
  const { smartAccountAddress, EOA } = useConfig();
  const [name, setName] = useState<string>("");
  const [reName, setReName] = useState<string>("");
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);

  // const handleUpdateName = () => {
  //   // setName(reName);
  //   setShowRenamebox(false);
  // };

  const fetchName = async () => {
    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        const { walletName } = usersSettings[userIndex];

        setName(walletName);
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
  };

  const handleUpdateName = async () => {
    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        usersSettings[userIndex].walletName = reName;
        await setUserSettingsData(usersSettings);
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }

    setShowRenamebox(false);
  };

  useEffect(() => {
    fetchName();
  }, [showRenamebox]);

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
      onclick: () =>
        navigate("/dashboard/select-an-address", {
          state: { from: "/setting/edit-account" },
        }),
    },
    {
      title: "Secret Recovery Phrase",
      navigate: "/setting/edit-account/recovery/warning-page",
    },
    {
      title: "Theme",
      navigate: "",
      onclick: () => setShowThemeModal(true),
    },
  ];

  return (
    <div className="h-full select-none">
      <PageTitle
        title="Account"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        leftDestinationRoute="/dashboard/settings"
      />
      <Web3AvatarComponent
        address={smartAccountAddress}
        className="w-16 h-16 mx-auto my-4"
      />

      <div className="px-2">
        {editAccountOptions.map((option, index) => (
          <div
            key={index}
            onClick={
              option.navigate === ""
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
        <RenameSmartAddress
          isOpen={showRenamebox}
          name={name}
          address={smartAccountAddress}
          onClose={() => {
            setShowRenamebox(false);
            // TODO Delete this 2 line below sandy
            handleUpdateName();
            setReName("");
          }}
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
