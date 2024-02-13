import SettingOptions from "./SettingOptions";
import { settingOptions } from "./settingOptionsData";

const Settings = () => (
  <>
    <div className=" max-w-[350px] mx-auto  bg-primary-bg">
      <header className="flex justify-center items-center  text-white">
        <h1 className="text-lg font-semibold mx-auto mt-4 mb-1 ">Settings</h1>
      </header>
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
