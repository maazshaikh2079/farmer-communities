import { useState, useCallback, useEffect } from "react";
import { useHttpClient } from "./http-hook.js";
import { useNavigate } from "react-router-dom";

let logoutTimer;

export const useAuth = () => {
  const navigate = useNavigate();

  const [token, setToken] = useState(null);
  const [farmerId, setFarmerId] = useState(null);

  const [farmername, setFarmername] = useState(null);
  const [email, setEmail] = useState(null);
  const [pfp, setPfp] = useState(null);

  const [tokenExpirationDate, setTokenExpirationDate] = useState(null);

  const { sendRequest } = useHttpClient();

  const loginHandler = useCallback(
    async (uid, token, expirationDate) => {
      setFarmerId(uid);
      setToken(token);

      // console.log("log> App.jsx - loginHandler() -");
      console.log("log> auth-hook.js - loginHandler() -");
      console.log(`log> token: ${token}`);
      console.log(`log> uid: ${uid}`);
      expirationDate &&
        console.log(
          `log> expirationDate.toISOString(): ${expirationDate.toISOString()}`
        );

      const expiration =
        expirationDate || new Date(new Date().getTime() + 1000 * 60 * 60);
      // expirationDate || new Date(new Date().getTime() + 10000);

      setTokenExpirationDate(expiration); // For auto-logout

      try {
        const responseData = await sendRequest(
          // url:
          `${import.meta.env.VITE_BACKEND_URL}/api/farmers/${uid}`
        );

        setFarmername(responseData.farmer.farmername);
        setEmail(responseData.farmer.email);
        setPfp(responseData.farmer.pfp);

        localStorage.setItem(
          "farmerData",
          JSON.stringify({
            farmerId: uid,
            token,
            expiration: expiration.toISOString(),
          })
        );
      } catch (err) {
        console.log(
          "log> Failed to fetch farmer after login - Error:",
          err.message
        );
      }
    },
    [sendRequest]
  );

  const logoutHandler = useCallback(() => {
    setToken(null);
    setFarmerId(null);

    setFarmername(null);
    setEmail(null);
    setPfp(null);

    setTokenExpirationDate(null); // For auto-logout

    localStorage.removeItem("farmerData");

    navigate("/");
  }, []);

  // auto-login useEffect
  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem("farmerData"));

    if (
      storedData &&
      storedData.token &&
      new Date(storedData.expiration) > new Date()
    ) {
      // console.log("log> App.jsx - useEffect() -");
      console.log("log> auth-hook.js - useEffect() -");
      console.log(`log> token: ${storedData.token}`);
      console.log(`log> farmerId: ${storedData.farmerId}`);
      console.log(`log> expiration: ${storedData.expiration}`);

      loginHandler(
        storedData.farmerId,
        storedData.token,
        new Date(storedData.expiration)
      );

      // console.log("log> App.jsx - useEffect() -");
      console.log("log> auth-hook.js - useEffect() -");
      console.log("log> Farmer auto-logged-in!");
    } else {
      // console.log("log> App.jsx - useEffect() -");
      console.log("log> auth-hook.js - useEffect() -");

      if (!storedData || !storedData.token) {
        console.log(
          "log> `!storedData` or `!storedData.token` i.e. localStorage is empty, log-in!"
        );
      } else {
        console.log(
          "log> token-expiration-date-time < current-date-time i.e. token expired, cannot auto-login, log-in again manually."
        );
      }

      navigate("/");
    }
  }, [loginHandler]);

  // auto-logout useEffect
  useEffect(() => {
    // when manaul-login or auto-login
    if (token && tokenExpirationDate) {
      const remainingTime =
        tokenExpirationDate.getTime() - new Date().getTime();
      logoutTimer = setTimeout(logoutHandler, remainingTime);
    }
    // when manaul-logout
    // if token == null
    else {
      clearTimeout(logoutTimer);
    }
  }, [token, tokenExpirationDate, logoutHandler]);

  return {
    token,
    farmerId,
    farmername,
    email,
    pfp,
    loginHandler,
    logoutHandler,
  };
};
