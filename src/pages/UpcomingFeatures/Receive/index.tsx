import { useEffect, useState } from "react";
import { ArrowLeft, Copy } from "react-feather";
import { QRCode } from "react-qrcode-logo";
import { useNavigate } from "react-router";
import {
  getItemFromStorage,
  copyToClipboard,
  getChainDetails,
  getShortDisplayString,
} from "../../../utils/helper";
import { useConfig } from "../../../context/ConfigProvider";

const Receive = () => {
  const navigate = useNavigate();
  const walletAddress = getItemFromStorage("smartAccount");
  const [chainLogo, setChainLogo] = useState("");
  const [accentColor, setAccentColor] = useState("");
  const { chainId } = useConfig();

  useEffect(() => {
    const currentChainDetails = getChainDetails(chainId);

    if (currentChainDetails) {
      setChainLogo(currentChainDetails.chainUri);
      setAccentColor(currentChainDetails.accentColor);
    }
  }, [chainId]);

  return (
    <div className="max-w-[350px] mx-auto overflow-hidden no-scrollbar bg-primary-bg h-full text-white">
      <header className=" mb-4">
        <div className="relative py-2 flex flex-row items-center">
          <button
            className="absolute left-0 "
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft color="white" className=" h-11 w-6 mx-3" />
          </button>
          <h1 className="text-lg font-semibold mx-auto">Receive</h1>
        </div>
      </header>

      <div className="flex flex-col gap-4 justify-center items-center mt-6 ">
        <div className="flex justify-center items-center bg-gray-50 p-2 rounded-3xl  shadow-white">
          <QRCode
            value={`ethereum:${walletAddress}`}
            logoImage={chainLogo}
            logoPaddingStyle="circle"
            logoPadding={5}
            qrStyle="dots"
            eyeRadius={10}
            ecLevel="M"
            eyeColor={accentColor}
            size={250}
            quietZone={15}
          />
        </div>

        <div className=" flex flex-col justify-center items-center gap-2 w-full font-semibold text-md tracking-wide">
          {getShortDisplayString(walletAddress)}

          <span
            onClick={() =>
              copyToClipboard(walletAddress, "Address copied successfully")
            }
            className=" flex justify-center gap-2 items-center text-sm font-semibold tracking-wide bg-secondary-bg border-2 border-black rounded-xl px-2 py-1  hover:bg-card-bg  "
          >
            <Copy className="hover:scale-105" size={20} />
            Copy address
          </span>
        </div>
      </div>
    </div>
  );
};

export default Receive;
