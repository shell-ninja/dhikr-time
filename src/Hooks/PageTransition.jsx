import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const PageTransition = ({ children }) => {
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    { scope: ref }
  );

  return <div ref={ref}>{children}</div>;
};

export default PageTransition;
