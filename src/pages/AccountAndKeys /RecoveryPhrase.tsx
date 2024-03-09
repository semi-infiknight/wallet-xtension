import { Copy, FileText } from "react-feather";
import { useLocation, useNavigate } from "react-router-dom";

import { PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import { Button } from "../../components/ui/button";
import PageTitle from "../../components/PageTitle";
import { copyToClipboard } from "../../utils/helper";

type NumberWordSectionType = {
  start: number;
  end: number;
};

const RecoveryPhrase = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state;
  const mnemonic = locationState.split(" ");

  const NumberWordSection = ({ start, end }: NumberWordSectionType) => {
    const words = mnemonic.slice(start - 1, end);

    return (
      <div className="w-full text-xs flex flex-col gap-2 pl-3  ">
        {words.map((word: any, index: any) => (
          <div className=" flex  items-center gap-2" key={start + index}>
            <span className="w-[15%] text-center text-neutral-400">
              {start + index < 10 ? `0${start + index}` : start + index}
            </span>
            <span className="w-[85%] tracking-wide font-semibold text-neutral-300">
              {word}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <PageTitle
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
        leftDestinationRoute="/settings/warning-page"
        title=""
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
      />
      <div className="w-full mx-auto">
        <div className="flex flex-col gap-3 justify-center items-center w-[90%] mx-auto mt-5">
          <p className="text-sm font-semibold tracking-wide flex gap-2">
            <FileText size={20} />
            <span>Your Secret Recovery Phrase</span>
          </p>
          <p className="text-xs text-center">
            Anyone who has these words can access your entire wallet! You should
            never share them
          </p>
        </div>

        <div className=" w-[95%] mx-auto mt-3 flex gap-3 justify-center items-center py-4 px-2 bg-card-bg rounded-xl divide-x divide-neutral-400 divide-opacity-50 ">
          <NumberWordSection start={1} end={12} />
          <NumberWordSection start={13} end={24} />
          {/* <NumberWordSection start={17} end={24} /> */}
        </div>

        <button
          onClick={() => {
            copyToClipboard(locationState, "Copied to clipboard");
          }}
          className="flex gap-2 text-sm mt-4 mx-auto justify-center items-center hover:scale-105 "
        >
          <Copy size={20} />
          <span>Copy To Clipboard</span>
        </button>
      </div>

      <Button
        variant={"tsxButton"}
        className="flex gap-2 bottom-4 absolute left-1/2 translate-x-[-50%] "
        size={"tsx"}
        onClick={() => navigate("/dashboard/settings")}
      >
        <FileText />
        <span>I've saved these words</span>
      </Button>
    </>
  );
};

export default RecoveryPhrase;
