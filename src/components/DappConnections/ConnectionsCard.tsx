import { DappConnectionsCardType } from "../../constants/Types";

const ConnectionsCard = ({
  name,
  hostname,
  icon,
  description,
}: DappConnectionsCardType) => (
  <>
    <div className=" relative max-w-[92%] mx-auto m-3 ">
      <div
        className={`flex flex-row gap-3 h-28 max-h-28 items-center bg-card-bg text-white rounded-xl shadow-md pl-3 pr-2 py-2 border-2 border-black hover:border-neutral-400`}
      >
        <img alt="" src={icon} className="w-11 h-9" />

        <div className="w-full flex justify-between items-center leading-[1.1em]">
          <div>
            <>
              <p className="text-md font-semibold">{name}</p>
              <p className="text-gray-150 font-semibold w-fit text-sm">
                {hostname}
              </p>
              <p className="text-gray-100 font-semibold w-fit text-sm">
                {description}
              </p>
            </>
          </div>
        </div>
      </div>
    </div>
  </>
);

export default ConnectionsCard;
