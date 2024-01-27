import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Slider from "react-slick";
import { Player } from "@lottiefiles/react-lottie-player";
import Button from "../../components/common/Button";
import { LandingTagLines } from "../../constants/landingTagLines";

function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const navigate = useNavigate();

  const settings = {
    dots: currentSlide < LandingTagLines.length - 1,
    infinite: false,
    autoplay: true,
    arrows: false,
    speed: 400,
    className: "center my-10 ",
    adaptiveHeight: true,
    pauseOnHover: false,
    autoplaySpeed: 5000,
    centerPadding: "60px",
    slidesToShow: 1,
    slidesToScroll: 1,
    beforeChange: (current: number) => setCurrentSlide(current),
  };

  return (
    <div className="text-center">
      <Slider {...settings}>
        {LandingTagLines.map((details) => (
          <div key={details.title} className="mb-10 w-full h-full">
            <h2 className="title mb-3 font-bold text-3xl text-white h-[90px]">
              {details.title}
            </h2>
            {details.jsonLogo && (
              <Player
                src={details.jsonLogo}
                autoplay
                loop
                style={{ width: "250px", height: "220px" }}
              ></Player>
            )}
            <p
              className={`p-8 pb-3 text-base text-center mx-2 text-purple-200 ${
                details.isFinal ? "mb-3" : ""
              } `}
            >
              {details.description}
            </p>
            {details.isFinal && (
              <Button
                className="min-w-[250px] border-0 text-white text-base bg-gray-900 hover:bg-gray-950 rounded-lg flex justify-center m-auto
                transition duration-500 hover:scale-105 p-3"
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
    </div>
  );
}

export default LandingPage;
