import { createContext, useReducer } from "react";

const userReducer = (state, action) => {
  switch (action.type) {
    case "SET":
      return action.payload;
    case "DELETE":
      return null;
  }
};

const UserContext = createContext();

export const UserContextProvider = (props) => {
  const [user, dispatch] = useReducer(userReducer, null);

  return (
    <UserContext.Provider value={[user, dispatch]}>
      {props.children}
    </UserContext.Provider>
  );
};

export default UserContext;
