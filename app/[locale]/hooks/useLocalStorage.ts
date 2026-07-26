/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import { IAuth } from "../types/user";

export default function useLocalStorage() {
  const [auth, setAuth] = useState<IAuth | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      const jsonAuth = localStorage.getItem("auth");
      const parsed: IAuth | undefined = jsonAuth ? JSON.parse(jsonAuth) : undefined;
      setAuth(parsed);
    }
  }, []);

  const handleSaveStorage = useCallback((next?: IAuth) => {
    if (typeof window !== "undefined" && window.localStorage) {
      if (next) {
        localStorage.setItem("auth", JSON.stringify(next));
      } else {
        localStorage.removeItem("auth");
      }
    }
  }, []);

  return { auth, setAuth, handleSaveStorage };
};
