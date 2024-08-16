const LoaderComponent = () => (
  <div
    className=" w-full h-full flex items-center justify-center bg-opacity-50 z-50 transition-opacity duration-[3000s] ease-in-out"
    style={{ backdropFilter: "blur(4px)" }}
  >
    <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
  </div>
);

export default LoaderComponent;
