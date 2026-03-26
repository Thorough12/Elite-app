import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import Slider from "react-slick";
import { FaCalendar, FaClock } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { MdOutlineArrowBack, MdOutlineArrowForward } from "react-icons/md";

type Appointment = {
  id: number;
  name: string;
  date: string;
  time: string;
  location: string;
  profileImg: string;
};

type AppointmentSliderProps = {
  appointments: Appointment[];
};

// Custom Next Arrow
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const NextArrow = (props: any) => {
  const { onClick } = props;
  return (
    <div className="custom-arrow next-arrow" onClick={onClick}>
      <MdOutlineArrowForward size={24} />
    </div>
  );
};

// Custom Prev Arrow
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PrevArrow = (props: any) => {
  const { onClick } = props;
  return (
    <div className="custom-arrow prev-arrow" onClick={onClick}>
      <MdOutlineArrowBack size={24} />
    </div>
  );
};

export default function AppointmentSlider({ appointments }: AppointmentSliderProps) {
  const settings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 4,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      {
        breakpoint: 1799,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: true,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: true,
        },
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          initialSlide: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <div className="slider-container">
      <Slider {...settings}>
        {appointments.map((appt) => (
          <div key={appt.id} className="card-slider-w">
            <div className="card-slider">
              <div className="cardProfile-header">
                <div className="cardProfile">
                  <img src={appt.profileImg} alt={appt.name} />
                </div>
                <h6>{appt.name}</h6>
              </div>
              <ul>
                <li><FaCalendar /> {appt.date}</li>
                <li><FaClock /> {appt.time}</li>
              </ul>
              <p><FaLocationDot /> {appt.location}</p>
              <button className="accept">Accept</button>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
}
