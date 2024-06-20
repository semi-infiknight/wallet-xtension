import { X } from "react-feather";
import { useNavigate } from "react-router-dom";
import PageTransitionWrapper from "../../../components/PageTransitionWrapper";
import GradientBg from "../../../components/GradientBg";

const ForgotPassword = () => {
  const navigate = useNavigate();

  return (
    <PageTransitionWrapper>
      <GradientBg />
      <div className="relative h-full w-full px-4 flex flex-col ">
        <div className="flex justify-between p-2 mt-4">
          <h1 className="text-lg font-semibold tracking-wide">
            Forgot Password?
          </h1>

          <X
            onClick={() => navigate("/lock-screen")}
            size={30}
            className="opacity-80 hover:opacity-100"
          />
        </div>
        <p className="text-gray-400  px-2 text-wrap mt-5 ">
          If you've forgotten your password, you need to sign out and re-enter
          your recovery phrase. After that, you can create a new password.
        </p>

        <div className="w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 flex flex-col gap-4 text-md font-semibold pt-0">
          <button
            onClick={() => navigate("/login")}
            className="p-4 w-full duration-200 rounded-[2rem] bg-white text-black hover:bg-opacity-80"
          >
            Try more Passwords
          </button>
          <button
            onClick={() => navigate("/sign-out")}
            className="p-4 rounded-[2rem] duration-200 w-full hover:bg-red-600 hover:text-white whitespace-nowrap"
          >
            Sign out
          </button>
        </div>
      </div>
    </PageTransitionWrapper>
  );
};

export default ForgotPassword;
