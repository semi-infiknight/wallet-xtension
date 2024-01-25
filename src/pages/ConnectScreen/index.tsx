import angle from "../../assets/angle-right.svg";
import eye from "../../assets/eye.svg";

const index = () => (
  <div className="p-2 mx-auto w-[357px] h-[600px] text-white  relative top-1/2 translate-y-[-50%]">
    <div className="flex items-center">
      <img src={angle} alt="back" className="rotate-180 h-4" />
      <p className="text-[14px] font-semibold">Back</p>
    </div>
    <p className="p-2 w-[90%] mx-auto mt-4 text-[18px] text-ellipsis text-slate-200 whitespace-nowrap overflow-hidden border border-slate-500 rounded-full ">
      https://cryptocafe-sandeep.netlify.app
    </p>
    <p className="text-center text-xl font-bold mt-4">Connect to</p>
    <p className="text-center text-xl font-bold">(0xd9829...82a44)</p>
    <p className="text-center text-[17px] font-semibold mt-6">
      Allow this site to:
    </p>
    <div className="mt-8 pb-6 flex item-center gap-2 border-b border-slate-500">
      <img
        src={eye}
        alt="eye"
        className="h-8 p-2 bg-blue-400 bg-opacity-10 rounded-full"
      />
      <p className="text-slate-300">
        See address, account balance, activity and suggest transactions to
        approve
      </p>
    </div>
    <div className=" absolute left-0 bottom-0 w-full  ">
      <p className=" mb-2 text-center text-[14px] text-slate-300">
        Only connect with sites you trust. Learn more
      </p>
      <div className="py-4 border-t border-gray-500  flex justify-around gap-2">
        <button className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg">
          Cancel
        </button>
        <button className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg">
          Connect
        </button>
      </div>
    </div>
  </div>
);

export default index;
