import { useContext } from "react";
import { AlertContext } from "./AlertContext";

const useAlert = () => {
  const { alert, showAlert, hideAlert } = useContext(AlertContext);
  return { alert, showAlert, hideAlert };
};

export default useAlert;
