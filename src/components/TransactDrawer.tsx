import { useNavigate } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../components/ui/tooltip";

import receiveIcon from "../assets/arrow-down.png";
import sendIcon from "../assets/arrow-up.png";
import swapIcon from "../assets/swap.png";
import bridgeIcon from "../assets/bridge.png";
import { getAccentColor } from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";

type TransactParam = {
  isOpen: boolean;
};
const TransactDrawer = ({ isOpen }: TransactParam) => {
  const navigate = useNavigate();
  const { chainId } = useConfig();
  const accentColor = getAccentColor(chainId);

  const menu = [
    {
      icon: `${sendIcon}`,
      name: "Send",
      navigateTo: "/dashboard/transaction/add-address",
    },
    {
      icon: `${receiveIcon}`,
      name: "Receive",
      navigateTo: "/dashboard/receive",
    },

    {
      icon: `${swapIcon}`,
      name: "Swap",
      navigateTo: "",
    },
    {
      icon: `${bridgeIcon}`,
      name: "Bridge",
      navigateTo: "",
    },
  ];

  return (
    <>
      <div
        className={`${
          isOpen ? "bottom-0 " : " translate-y-full bg-transparent"
        }   fixed flex justify-center items-end bottom-0 left-1/2 translate-x-[-50%]  w-full h-[110%] bg-primary-bg   text-white  rounded-t-3xl  mt-10 px-4 py-5 transition duration-1000  transform bg-opacity-90 pb-24`}
      >
        <div className="flex flex-col gap-3 w-full justify-center text-md ">
          <h1 className="text-lg font-semibold tracking-wide mb-2 mx-auto">
            Transact
          </h1>
          <div className=" flex  flex-wrap justify-evenly gap-2 ">
            <TooltipProvider>
              {menu.reverse().map((item, index) => (
                <div key={index} className="p-2">
                  <Tooltip>
                    <TooltipTrigger
                      className=" 
                      flex flex-row text-white  border-gray-950 hover:scale-105"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <button
                          key={index}
                          disabled={item.navigateTo === ""}
                          onClick={() => {
                            navigate(item.navigateTo);
                          }}
                          className="w-full flex justify-center items-center gap-3 w-[64px] h-[64px] bg-[#323232] rounded-xl "
                          style={{
                            background:
                              item.navigateTo !== "" ? accentColor : "",
                          }}
                        >
                          <img
                            className={` ${
                              item.navigateTo === "" && "bg-white"
                            } h-9 p-2 rounded-full bg-white`}
                            src={item.icon}
                            alt="bridgeIcon"
                          />
                        </button>
                        <p>{item.name}</p>
                      </div>
                    </TooltipTrigger>
                    {item.navigateTo === "" && (
                      <TooltipContent className="bg-secondary-bg text-white border-black">
                        <p>Coming Soon</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </div>
              ))}
            </TooltipProvider>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactDrawer;
