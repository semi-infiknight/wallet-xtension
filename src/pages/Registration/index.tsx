import { useState } from "react";
import { Link } from "react-router-dom";
import icon128 from "../../assets/icons/main-logo.png";
import Register from "./Register";
import Import from "./Import";
import { removeItemFromStorage } from "../../utils/helper";
import { REGISTER, STORAGE_KEYS } from "../../constants/Enums";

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
                className="inline-block px-8 py-3 mx-auto text-black hover:text-white bg-white hover:bg-black rounded-full md:mx-0 border-2"
                onClick={() => {
                  setShowRegister(REGISTER.REGISTER_NEW);
                  removeItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
                }}
              >
                Create new Wallet
              </a>
            </div>
            <div className="flex justify-center">
              <Link to="/login">
                <a
                  href="_#"
                  className="inline-block px-12 py-3 mx-auto text-white rounded-full hover:bg-black transition duration-500 hover:scale-110 md:mx-0 border-2"
                >
                  Login to Wallet
                </a>
              </Link>{" "}
            </div>
            <button
              className={`m-auto mt-5 flex text-[15px]`}
              onClick={() => {
                setShowRegister(REGISTER.IMPORT);
                removeItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
              }}
            >
              Want to recover your wallet ?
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
