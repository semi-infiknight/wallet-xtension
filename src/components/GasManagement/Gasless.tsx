import { ArrowDown } from "react-feather";
import Switch from "../Switch";
import { GaslessType } from "../../constants/Types";

const Gasless = ({ isGasless, toggleSwitch, isAdCompleted }: GaslessType) => (
  <div className=" flex items-center justify-between w-[85%] pr-1 text-white text-md ">
    {isAdCompleted ? (
      <div className="w-full flex justify-center items-center gap-1 py-1">
        <ArrowDown size={17} className="animate-bounce" />
        <p className=" text-xs text-center">
          Click below to finalize your gasless transaction.
        </p>
      </div>
    ) : (
      <>
        <p className=" font-sans font-semibold tracking-wide ">Go Gasless</p>
        <Switch value={isGasless} onChange={toggleSwitch} />
      </>
    )}
  </div>
);

export default Gasless;
