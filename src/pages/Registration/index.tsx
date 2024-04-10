import { useState } from "react";
import { Link } from "react-router-dom";
import icon128 from "../../assets/icons/main-logo.png";
import Register from "./Register";
import Import from "./Import";
import { removeItemFromStorage } from "../../utils/helper";
import { REGISTER } from "../../constants/Enums";

function Registration() {
  const [showRegister, setShowRegister] = useState<string>(REGISTER.DEFAULT);

  const renderComponent = () => {
    switch (showRegister) {
      case REGISTER.REGISTER_NEW:
        return <Register />;

      case REGISTER.IMPORT:
        return <Import />;

      default:
        return (
          <>
            <div className="flex justify-center mt-[80px] mb-5">
              <a
                href="#_"
                className="relative inline-flex justify-center items-center px-12 py-3 overflow-hidden text-md font-medium text-indigo-600 border-2 border-indigo-600 rounded-full hover:text-white group hover:bg-gray-50"
              >
                <span className="absolute left-0 block w-full h-0 transition-all bg-indigo-600 opacity-100 group-hover:h-full top-1/2 group-hover:top-0 duration-400 ease"></span>
                <span className="absolute right-0 flex items-center justify-start w-10 h-10 duration-300 transform translate-x-full group-hover:translate-x-0 ease">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    ></path>
                  </svg>
                </span>
                <span
                  className="relative"
                  onClick={() => {
                    setShowRegister(REGISTER.REGISTER_NEW);
                    removeItemFromStorage("smartAccount");
                  }}
                >
                  Create new Wallet
                </span>
              </a>
            </div>
            <div className="flex justify-center">
              <Link to="/login">
                <a
                  href="_#"
                  className="inline-block px-12 py-3 mx-auto text-white bg-blue-600 rounded-full hover:bg-blue-700 md:mx-0 border-2"
                >
                  Login to Account
                </a>
              </Link>{" "}
            </div>
            <button
              className={`m-auto mt-5 flex text-[15px]`}
              onClick={() => {
                setShowRegister(REGISTER.IMPORT);
                removeItemFromStorage("smartAccount");
              }}
            >
              Want to recover your account ?
            </button>
          </>
        );
    }
  };

  return (
    <div>
      <img src={icon128} alt="logo" className="w-40  h-36 m-auto mt-12" />
      <h1 className="font-bold  text-center text-xl m-auto">WalletX</h1>

      {renderComponent()}
    </div>
  );
}

export default Registration;
