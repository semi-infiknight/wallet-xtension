import { FaDiscord, FaTwitter } from "react-icons/fa6";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import PageTitle from "../../../components/PageTitle";
import supportIcon from "../../../assets/support.svg";

const UserSupport = () => (
  <>
    <PageTitle
      leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
      leftDestinationRoute="/dashboard/settings"
      title="Support"
      rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
    />

    <div className="w-[90%] mx-auto my-auto mt-10 flex flex-col justify-center items-center">
      <img src={supportIcon} className="h-40 my-2" alt="this is support icon" />
      <p className="text-md font-semibold tracking-wider text-center">
        Get in touch with us for any assistance or help.
      </p>

      <div className="w-full flex flex-col gap-3 justify-center items-center mt-10 text-sm">
        <a
          href="https://discord.gg/wu6XArD2g8"
          target="_blank"
          rel="noreferrer"
          className="w-[55%]  group flex gap-5 justify-center items-center border hover:scale-105 border-neutral-400 bg-secondary-bg py-2 px-2 rounded-xl "
        >
          <span>Join Discord</span>
          <FaDiscord size={20} className="group-hover:animate-bounce" />
        </a>
        <span className="text-xs font-semibold text-neutral-300">OR</span>
        <a
          href="https://twitter.com/getWalletX"
          target="_blank"
          rel="noreferrer"
          className="w-[55%] group flex gap-5 justify-center items-center border hover:scale-105 border-neutral-400 bg-secondary-bg py-2 px-2 rounded-xl "
        >
          <span>DM on twitter</span>
          <FaTwitter size={18} className="group-hover:animate-bounce" />
        </a>
      </div>
    </div>
  </>
);

export default UserSupport;
