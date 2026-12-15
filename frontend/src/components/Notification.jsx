import { useContext } from "react";
import NotificationContext from "../contexts/NotificationContext";

import Alert from "react-bootstrap/Alert";

const Notification = () => {
  const [notification] = useContext(NotificationContext);
  if (notification === null) {
    return null;
  }
  return <Alert variant={notification.type}>{notification.text}</Alert>;
};

export default Notification;
