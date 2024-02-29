import ComingSoon from "../../components/common/ComingSoon";
// TODO: this needs to be added later
// import Nfts from "../../components/DashboardComponents/Tabs/DashboardTabs/TabContent/Nfts";

const Collectibles = () => (
  <div>
    <header className="flex justify-center items-center  text-white">
      <h1 className="text-lg font-semibold mx-auto mt-4 mb-1 ">Collectibles</h1>
    </header>

    <ComingSoon isNotFullHeight={true} customHeight="h-[480px]" />
    {/* <Nfts /> */}
  </div>
);

export default Collectibles;
