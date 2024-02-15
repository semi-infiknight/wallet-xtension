// import Nfts from "../../components/DashboardComponents/Tabs/DashboardTabs/TabContent/Nfts";

const Collectables = () => (
  <div className="h-full">
    <header className=" absolute w-full left-0 flex justify-center items-center  text-white ">
      <h1 className="text-lg font-semibold mx-auto mt-4 mb-1 ">Collectibles</h1>
    </header>

    <div className="py-4 h-full flex justify-center items-center">
      <div className="relative mt-12">
        <h2 className="text-white text-3xl md:text-xl font-bold flex flex-row justify-center items-center">
          Coming
          <div className="relative text-sm mx-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              className="bi bi-caret-up-fill text-card-bg2"
              viewBox="0 0 16 16"
            >
              <path d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
            </svg>
            <div className="absolute -top-16 -right-14 transform -rotate-45 text-card-bg2">
              <p className="font-light text-lg text-white bg-card-bg rounded-md px-2 py-0">
                super
              </p>
            </div>
          </div>
          Soon
        </h2>
      </div>
    </div>
    {/* <Nfts /> */}
  </div>
);

export default Collectables;
