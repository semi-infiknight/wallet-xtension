import { PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import SettingOptions from "./SettingOptions";
import PageTitle from "../../components/PageTitle";

const Settings = () => (
  <>
    <div className=" max-w-[350px] mx-auto  bg-primary-bg">
      <PageTitle
        title="Settings"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />

      <SettingOptions />
    </div>
  </>
);

export default Settings;
