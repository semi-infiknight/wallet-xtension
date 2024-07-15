import { SetStateAction, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Slider from "react-slick";
import { SkipForward } from "react-feather";
import Button from "../../components/common/Button";
import { LandingTagLines } from "../../constants/landingTagLines";
import leftBtn from "../../assets/nextPageBtnLeft.png";
import rightBtn from "../../assets/nextPageBtnRight.png";

function LandingPage() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [animationClass, setAnimationClass] = useState("");

  const handleSkip = () => {
    navigate("/register");
  };

  interface ArrowProps {
    currentSlide: number;
    slideCount: number;
  }

  const PrevArrow = (props: ArrowProps) => {
    const { currentSlide: slideIndex, ...rest } = props;

    return slideIndex === 0 ? null : (
      <img src={leftBtn} alt="nextPageBtn" {...rest} />
    );
  };

  const NextArrow = (props: ArrowProps) => {
    const { currentSlide: slideIndex, slideCount, ...rest } = props;

    return slideIndex === slideCount - 1 ? null : (
      <img src={rightBtn} alt="nextPageBtn" {...rest} />
    );
  };

  const settings = {
    infinite: false,
    autoplay: false,
    speed: 400,
    className: "center my-10 ",
    adaptiveHeight: true,
    pauseOnHover: false,
    autoplaySpeed: 5000,
    centerPadding: "60px",
    slidesToShow: 1,
    slidesToScroll: 1,
    prevArrow: <PrevArrow currentSlide={0} slideCount={0} />,
    nextArrow: <NextArrow currentSlide={0} slideCount={0} />,
    beforeChange: (current: any, next: SetStateAction<number>) => {
      setAnimationClass(`slide-to-${next}`);
      setCurrentSlide(next);
    },
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setAnimationClass("");
    }, 400); // 400ms is the slide transition speed

    return () => clearTimeout(timeout);
  }, [animationClass]);

  return (
    <div className="text-center flex flex-col h-full">
      {/* Check if it's not the last slide */}
      <Button
        className={`place-self-end min-w-fit bg-white bg-opacity-10 text-gray-500 rounded-2xl flex justify-center items-center gap-1  transition duration-500 hover:scale-105 px-1 py-2  mr-5 mt-2 ${
          currentSlide !== LandingTagLines.length - 1 ? " " : " invisible "
        }`}
        onClick={() => handleSkip()}
      >
        <span className="text-xs">Skip</span>
        <SkipForward size={11} />
      </Button>
      <Slider {...settings} className=" h-full flex">
        {LandingTagLines.map((details) => (
          <div
            key={details.title}
            className="flex flex-col gap-10  justify-evenly  w-full h-full"
          >
            <h2
              className={`mt-5 flex justify-center items-center  font-bold text-lg text-white `}
            >
              {details.title}
            </h2>
            <img
              src={details.icon}
              alt="icon"
              className="h-44 m-auto mt-20 mb-12"
            />
            <p
              className={`p-8 pb-3 text-center mx-2 text-purple-200 ${
                details.isFinal ? "mb-3" : ""
              } `}
            >
              {details.description}
            </p>
            {details.isFinal && (
              <Button
                className="min-w-[250px] border-0 text-white bg-slate-950 hover:bg-opacity-90 rounded-2xl flex justify-center mx-auto mt-5  shadow-lg shadow-black
                transition duration-500 hover:scale-105 p-3 my-5"
                onClick={() => {
                  navigate("/register", { replace: true });
                }}
              >
                Get started
              </Button>
            )}
          </div>
        ))}
      </Slider>
      {currentSlide !== LandingTagLines.length - 1 && (
        <div className="flex justify-center items-center gap-1 mb-2">
          {[0, 1, 2, 3].map((_, index) => (
            <div
              key={index}
              className={`h-1 w-8 rounded-full transition-all duration-500 ${
                currentSlide >= index ? "bg-primary-bg" : "bg-gray-300"
              } ${animationClass}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default LandingPage;
