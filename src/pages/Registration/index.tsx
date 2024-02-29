import { useState } from "react";
import { ArrowRightCircle } from "react-feather";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import icon128 from "../../assets/icons/main-logo.png";
import Register from "./Register";
import Import from "./Import";
import { removeItemFromStorage } from "../../utils/helper";
import { REGISTER } from "../../constants/Enums";

function Registration() {
  const [showRegister, setShowRegister] = useState<string>(
    REGISTER.REGISTER_NEW,
  );

  const renderComponent = () => {
    switch (showRegister) {
      case REGISTER.REGISTER_NEW:
        return <Register />;

      case REGISTER.IMPORT:
        return <Import />;

      default:
        return (
          <>
            <Button
              className="min-w-[300px] mt-[80px] text-white bg-neutral-900 hover:bg-neutral-600 rounded-3xl flex justify-center m-auto
              transition duration-500 hover:scale-110 p-2"
              onClick={() => {
                setShowRegister(REGISTER.REGISTER_NEW);
                removeItemFromStorage("smartAccount");
              }}
            >
              <div className="p-2 flex justify-between items-center gap-5 font-bold">
                Create new Wallet <ArrowRightCircle />{" "}
              </div>
            </Button>
            <Button
              className="min-w-[300px] mt-[10px] text-white bg-neutral-900 hover:bg-neutral-600 rounded-3xl flex justify-center m-auto
              transition duration-500 hover:scale-110 p-2"
              onClick={() => {
                setShowRegister(REGISTER.IMPORT);
                removeItemFromStorage("smartAccount");
              }}
            >
              <div className="p-2 flex justify-between items-center gap-5 font-bold">
                Recover Wallet <ArrowRightCircle />{" "}
              </div>
            </Button>
            <Link className={`mt-3 flex justify-center`} to={"/login"}>
              Already Have an account ? Login
            </Link>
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
