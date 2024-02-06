import { useNavigate } from "react-router-dom";
import logo from "../../../assets/tokens/eth.png";
import angleRight from "../../../assets/angle-right.svg";

const index = () => {
  const navigate = useNavigate();

  return (
    <div className="p-2 mx-auto w-[357px] h-[600px] text-white  relative top-1/2 translate-y-[-50%]">
      <div className="p-2 px-6 mx-auto mt-2 flex justify-center items-center gap-2 border w-min rounded-full">
        <span className="p-[2px] h-[2px] rounded-full bg-slate-300"></span>
        <p>Mumbai</p>
      </div>
      <p className=" mt-4 text-center text-2xl font-semibold">
        Allow this site to switch the network?
      </p>
      <p className="text-gray-400 mt-2 text-center text-[15px]">
        This will switch the selected network within WalletX to a previously
        added network:
      </p>

      <div className="mx-auto mt-6  w-4/5 flex justify-between items-center">
        <img src={logo} alt="logo" className="rounded-full h-20" />
        <div className="w-full flex items-center">
          <span className="w-full border border-gray-500"></span>
          <img
            src={angleRight}
            alt="logo"
            className="p-1 h-8 bg-blue-500 rounded-full"
          />
          <span className="w-full border border-gray-500"></span>
        </div>
        <img src={logo} alt="logo" className="h-20 rounded-full" />
      </div>

      <div
        className="py-4 absolute left-0 bottom-0 w-full  border-t border-gray-500  flex justify-around gap-2"
        onClick={() => navigate("/connect-screen")}
      >
        <button className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg">
          Cancel
        </button>
        <button
          className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
          onClick={() => navigate("/web-injection")}
        >
          Switch Network
        </button>
      </div>
    </div>
  );
};

export default index;
