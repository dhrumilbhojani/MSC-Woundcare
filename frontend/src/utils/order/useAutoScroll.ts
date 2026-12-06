import { useEffect } from "react";

export const useAutoScroll = (
  condition: boolean,
  ref: React.RefObject<HTMLElement | null>
) => {
  useEffect(() => {
    if (condition && ref.current) {
      ref.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [condition, ref]);
};
