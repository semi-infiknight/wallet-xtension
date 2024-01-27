import { useState } from "react";
import { ArrowRightCircle } from "react-feather";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import icon128 from "../../assets/icons/main-logo.png";
import Register from "./Register";
import { removeItemFromStorage } from "../../utils/helper";

function Registration() {
  const [showRegister, setShowRegister] = useState(false);

  return (
    <div>
      <img src={icon128} alt="logo" className="w-40  h-36 m-auto mt-12" />
      <h1 className="font-bold  text-center text-2xl m-auto">WalletX</h1>

      {showRegister ? (
        <Register />
      ) : (
        <>
          <Button
            className="min-w-[300px] mt-[80px] text-white bg-gray-900 hover:bg-gray-600 rounded-3xl flex justify-center m-auto
        transition duration-500 hover:scale-110 p-2"
            onClick={() => {
              setShowRegister(true);
              removeItemFromStorage("smartAccount");
            }}
          >
            <div className="p-2 text-base flex justify-between items-center gap-5 font-bold">
              Create new Wallet <ArrowRightCircle />{" "}
            </div>
          </Button>
          <Link className={`mt-3 text-base flex justify-center`} to={"/login"}>
            Already Have an account ? Login
          </Link>
        </>
      )}
    </div>
  );
}

export default Registration;
