import { PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import SettingOptions from "./SettingOptions";
import { settingOptions } from "./settingOptionsData";
import PageTitle from "../../components/PageTitle";
import logOutIcon from "../../assets/Logout.svg";

const Settings = () => (
  <>
    <div className=" max-w-[350px] mx-auto  bg-primary-bg">
      <PageTitle
        title="Settings"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <img
        className="h-9 absolute top-2 right-3"
        src={logOutIcon}
        alt="logout icon"
      />
      <div
        className={`${
          settingOptions.length >= 5 ? "overflow-y-scroll max-h-screen " : ""
        }`}
      >
        <SettingOptions />
      </div>
    </div>
  </>
);

export default Settings;
