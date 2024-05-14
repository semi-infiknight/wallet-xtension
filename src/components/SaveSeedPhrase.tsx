import { Lock } from "react-feather";
import { useNavigate } from "react-router-dom";
import settingIcon from "../assets/NavBarIcons/settings-icon.svg";
import angleRight from "../assets/angle-right.svg";
import { Button } from "../components/ui/button";

const SaveSeedPhrase = () => {
  const navigate = useNavigate();

  return (
    <div className="absolute top-0 left-0 h-full w-full bg-black">
      <div className="relative h-full  flex flex-col gap-4 p-4  text-sm font-semibold">
        <p className="font-semibold text-center text-md">
          Protect Your Account
        </p>
        <p className="mt-4">
          Your account's security is vital. Please save your secret recovery
          phrase now.
        </p>

        <p className="text-red-400 font-semibold ">
          Losing it means risking access to your funds. Keep it confidential!
        </p>

        <div
          onClick={() => navigate("/settings/warning-page")}
          className="flex items-center gap-2 bg-white bg-opacity-40 p-2 px-4 mt-6  text-sm rounded w-fit mx-auto"
        >
          <div className="flex gap-1">
            <img src={settingIcon} className="h-5 w-5" />
            <p>Settings</p>
          </div>
          <img src={angleRight} className="h-5 w-5" />
          <div className="flex gap-1">
            <Lock className="h-5 w-5" />
            <p className="whitespace-nowrap">Export Mnemonic</p>
          </div>
        </div>
        <Button
          variant={"tsxButton"}
          className="absolute block mx-auto bottom-4"
          size={"tsx"}
          onClick={() =>
            navigate("/dashboard", { state: { from: "save-seedphrase-page" } })
          }
        >
          <span>Okay</span>
        </Button>
      </div>
    </div>
  );
};

export default SaveSeedPhrase;
