import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronRight } from "react-feather";

import { getExtensionURL, checkExtensionApp } from "../../utils/helper";
import { settingOptions } from "./settingOptionsData";

const SettingOptions = () => {
  const navigate = useNavigate();

  return (
    <div className="relative ">
      <div className=" w-full mx-auto mt-2  flex px-2  flex-col  ">
        <div className="w-full flex flex-col max-h-[470px] pb-6 overflow-y-scroll ">
          {settingOptions.map((options, index: number) => {
            if (
              !options.shouldExpandView ||
              (options.shouldExpandView && checkExtensionApp())
            ) {
              return (
                <div
                  key={index}
                  onClick={() => {
                    if (options.shouldExpandView === true) {
                      window.open(getExtensionURL(), "_black");
                    } else if (
                      options.navigateTo === "" &&
                      !options.shouldNavigate
                    ) {
                      toast("Coming Soon", {
                        icon: "🔥",
                      });
                    } else navigate(options.navigateTo);
                  }}
                  className={`flex justify-between gap-1 text-gray-100  hover:bg-card-bg  cursor-pointer rounded-lg px-2 py-3  w-full`}
                >
                  <div className="w-[7%] flex justify-center items-center ml-1">
                    {typeof options.logo !== "string" ? (
                      <>{options.logo}</>
                    ) : (
                      <>
                        <img src={options.logo} alt="" />
                      </>
                    )}
                  </div>
                  <div className="w-[80%] px-2 my-auto">
                    <h1 className="font-medium text-md "> {options.title}</h1>
                    <p className="text-xs pr-1 text-gray-300 ">
                      {options.description}
                    </p>
                  </div>
                  <div className=" flex justify-end items-center w-[13%] text-xl font-semibold text-gray-300">
                    <ChevronRight />
                  </div>
                </div>
              );
            }

            return <div key={index}></div>;
          })}
        </div>
      </div>
    </div>
  );
};

export default SettingOptions;
