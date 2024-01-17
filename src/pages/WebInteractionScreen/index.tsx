import pfp from "../../assets/profile.svg";
import logo from "../../assets/icons/eth_logo.png";

const index = () => (
  <div className="p-2 mx-auto w-[357px] h-[600px] relative top-1/2 translate-y-[-50%] text-white  ">
    <div className=" py-2 flex items-center gap-4 w-full border-b border-slate-400">
      <div className="relative w-fit">
        <img src={pfp} alt="pfp" className="h-12" />
        <img
          src={logo}
          alt="logo"
          className="h-6 absolute top-[-25%] right-[-25%] rounded-full"
        />
      </div>

      <div className="w-full">
        <div className="flex w-full justify-between mb-2">
          <p>Ethereum Mainnet</p>
          <p>Balance</p>
        </div>
        <div className="flex w-full justify-between">
          <p className="font-semibold">Main Account</p>
          <p className="font-semibold">0 ETH</p>
        </div>
      </div>
    </div>
    <p className="p-2 px-4 mt-6 mx-auto rounded-full border w-min">
      https://rarible.com
    </p>
    <p className="mt-4 text-center text-3xl font-bold">Signture request</p>
    <p className="mt-2 mx-auto w-[90%] text-center text-slate-400 text-[14px] ">
      Only sign this message if you fully understand the content and trust the
      requesting site.
    </p>
    <p className="mt-4 mb-2 text-slate-400 text-[17px] text-center ">
      You are signing:
    </p>
    <div className="p-4 border-y border-slate-400 text-slate-400">
      <p className="mb-2 text-[17px]">Message:</p>
      <p className="text-wrap text-[14px]">
        I want to login on Rarible at 2024-01-14T03:01:36.677Z. I accept the
        Rarible Terms of Service https://statice.rarible.com/terms.pdf and I am
        at least 13 years old.
      </p>
    </div>
    <div className="py-4 absolute left-0 bottom-0 w-full border-t border-gray-500  flex justify-around gap-2">
      <button className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg">
        Reject
      </button>
      <button className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg">
        Sign
      </button>
    </div>
  </div>
);

export default index;
