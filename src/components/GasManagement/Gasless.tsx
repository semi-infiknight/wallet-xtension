import Switch from "../Switch";
import { GaslessType } from "../../constants/Types";

const Gasless = ({ isGasless, toggleSwitch }: GaslessType) => (
  <div className="flex items-center justify-between w-[85%] pr-1 text-white text-base  ">
    <p className="text-[16px] font-sans font-semibold tracking-wide ">
      Watch Ads and go gasless
    </p>
    <Switch value={isGasless} onChange={toggleSwitch} />
  </div>
);

export default Gasless;
