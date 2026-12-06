import { useEffect, useRef } from "react";
import { signOut } from "../utils/authProvider";

const idleLogOutMinute = parseInt(
  import.meta.env.VITE_IDLE_LOGOUT_MINUTE || "15"
);

const IDLE_TIME = idleLogOutMinute * 60 * 1000;

export const useIdleTimer = () => {
  const timerRef = useRef<number | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const isLoggingOutRef = useRef(false);

  const logoutOnce = () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;

    // 🔔 notify ALL tabs
    channelRef.current?.postMessage("LOGOUT");

    signOut();
  };

  const resetLocalTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = window.setTimeout(() => {
      logoutOnce();
    }, IDLE_TIME);
  };

  const handleUserActivity = () => {
    if (document.visibilityState === "hidden") return;

    resetLocalTimer();
    channelRef.current?.postMessage("ACTIVE");
  };

  useEffect(() => {
    channelRef.current = new BroadcastChannel("user-activity");

    channelRef.current.onmessage = (event) => {
      if (event.data === "ACTIVE") {
        resetLocalTimer();
      }

      if (event.data === "LOGOUT") {
        logoutOnce(); // 🔥 force logout in this tab
      }
    };

    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((event) =>
      window.addEventListener(event, handleUserActivity)
    );

    resetLocalTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      channelRef.current?.close();
      events.forEach((event) =>
        window.removeEventListener(event, handleUserActivity)
      );
    };
  }, []);
};
