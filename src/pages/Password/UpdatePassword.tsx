import React, { useState } from "react";
import { EyeOff, X, Eye, Shield, AlertTriangle } from "react-feather";
import { useNavigate } from "react-router-dom";

const isPasswordStrong = (password: string): boolean => {
  // Basic strength check: at least 8 characters, one uppercase, one lowercase, one number
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  return regex.test(password);
};

const UpdatePassword = () => {
  const [oldPassword, setOldPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showOldPassword, setShowOldPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  const [passwordMismatch, setPasswordMismatch] = useState<boolean>(false);
  const [showUpdateFields, setShowUpdateFields] = useState<boolean>(false);
  const [showOldPasswordField, setShowOldPasswordField] =
    useState<boolean>(true);
  const navigate = useNavigate();

  const handleOldPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOldPassword(e.target.value);
  };

  const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewPassword(e.target.value);
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setConfirmPassword(e.target.value);
  };

  const isNewPasswordMatch = newPassword === confirmPassword;
  const isNewPasswordValid =
    newPassword.length >= 8 && newPassword !== oldPassword;

  const toggleShowOldPassword = () => {
    setShowOldPassword((prevState) => !prevState);
  };

  const toggleShowNewPassword = () => {
    setShowNewPassword((prevState) => !prevState);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword((prevState) => !prevState);
  };

  const handleProceedClick = () => {
    // const savedPassword = localStorage.getItem("password");
    const savedPassword = "password";

    if (savedPassword === oldPassword) {
      setShowUpdateFields(true);
      setPasswordMismatch(false);
      setShowOldPasswordField(false); // Hide the old password field
    } else {
      setPasswordMismatch(true);
    }
  };

  const handleChangePasswordClick = () => {
    // Save the new password to local storage
    localStorage.setItem("password", newPassword);
  };

  return (
    <div className="bg-primary-bg relative h-full w-full px-4  flex flex-col">
      <div className="flex justify-between items-center p-2 mt-4">
        <h1 className="text-lg font-semibold tracking-wide ">
          Change Password
        </h1>

        <X
          onClick={() => navigate("/settings/security")}
          size={30}
          className="opacity-80 hover:opacity-100"
        />
      </div>
      <p className=" px-2 text-wrap ">
        Change the password to unlock your wallet each time you use your
        computer. It can't be used to recover your wallet.
      </p>
      {showOldPasswordField && (
        <div className="px-2 my-5">
          <div className="my-5">
            <p className="text-sm font-bold my-2">Previous Password</p>
            <div
              className={`flex border-2 rounded-xl pl-3 pr-2 py-5 justify-between items-center ${
                oldPassword ? "opacity-100" : "opacity-60"
              }`}
            >
              <input
                type={showOldPassword ? "text" : "password"}
                placeholder="Enter Previous Password"
                value={oldPassword}
                onChange={handleOldPasswordChange}
                className=" bg-transparent focus:outline-none w-full mr-2  "
              />

              <span
                onClick={toggleShowOldPassword}
                className="transition-opacity duration-300"
              >
                {showOldPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </span>
            </div>
            {passwordMismatch && oldPassword !== "" && (
              <p className="text-red-500 text-sm mb-4 ml-2">
                Password doesn't match
              </p>
            )}
          </div>
          <button
            onClick={handleProceedClick}
            className="p-4 w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 duration-200 rounded-full bg-white text-gray-950 hover:bg-opacity-80 font-semibold tracking-wider  mt-6"
          >
            Proceed
          </button>
        </div>
      )}

      {showUpdateFields && (
        <div className="px-2 my-5">
          <div className="my-5">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold my-2"> New Password</p>
              <div className="flex items-center text-xs px-2">
                {newPassword === "" ? (
                  <span className="text-gray-500">8 min characters</span>
                ) : (
                  <>
                    {isPasswordStrong(newPassword) && (
                      <div className=" flex justify-center items-center gap-1">
                        <span className="text-green-500">Strong</span>
                        <Shield size={16} className="text-green-500 " />
                      </div>
                    )}
                    {!isPasswordStrong(newPassword) && (
                      <div className=" flex justify-center items-center gap-1">
                        <span className="text-red-500">Weak</span>
                        <AlertTriangle size={16} className="text-red-500 " />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <div
              className={`flex border-2 rounded-xl pl-3 pr-2 py-5 justify-between items-center ${
                newPassword ? "opacity-100" : "opacity-60"
              }`}
            >
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter New Password"
                value={newPassword}
                onChange={handleNewPasswordChange}
                className=" bg-transparent focus:outline-none w-full mr-2 "
              />

              <span
                onClick={toggleShowNewPassword}
                className="transition-opacity duration-300"
              >
                {showNewPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </span>
            </div>
          </div>
          <div className="my-5">
            <p className="text-sm font-bold my-2">Confirm New Password</p>
            <div
              className={`flex border-2 rounded-xl pl-3 pr-2 py-5 justify-between items-center ${
                confirmPassword ? "opacity-100" : "opacity-60"
              }`}
            >
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                className=" bg-transparent focus:outline-none w-full mr-2  "
              />

              <span
                onClick={toggleShowConfirmPassword}
                className="transition-opacity duration-300"
              >
                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </span>
            </div>
            {newPassword !== confirmPassword && confirmPassword !== "" && (
              <span className="text-gray-400 text-sm">
                Passwords do not match
              </span>
            )}
          </div>

          <button
            disabled={!isNewPasswordValid || !isNewPasswordMatch}
            onClick={handleChangePasswordClick}
            className={`p-4 w-[90%] absolute left-1/2 translate-x-[-50%] bottom-6 duration-200 rounded-full bg-white text-gray-950 hover:bg-opacity-80 font-semibold tracking-wider  mt-6 ${
              !isNewPasswordValid || !isNewPasswordMatch
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-opacity-80"
            }`}
          >
            Change Password
          </button>
        </div>
      )}
    </div>
  );
};

export default UpdatePassword;
