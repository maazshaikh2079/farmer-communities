import { createContext } from "react";

export const AuthContext = createContext({
  isLoggedIn: false,
  farmerId: null,
  farmername: null,
  email: null,
  pfp: null,
  token: null,
  loginHandler: () => {},
  logoutHandler: () => {},
});
