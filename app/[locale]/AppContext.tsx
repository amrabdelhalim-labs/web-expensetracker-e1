"use client";
import { createContext, useState, useContext } from "react";
import type { ReactNode, ReactElement, Dispatch, SetStateAction } from "react";
import { IAuth } from "./types/user";
import { Transaction } from "./types/transaction";
import useLocalStorage from "./hooks/useLocalStorage";

type Props = {
  children: ReactNode;
};

type AppContextType = {
  auth?: IAuth;
  transactions: Transaction[];
  authenticate: (auth?: IAuth) => void;
  addTransaction: (transaction: Transaction) => void;
  setTransactions: Dispatch<SetStateAction<Transaction[]>>;
  removeTransaction: (id: string) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: Props): ReactElement {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { auth, setAuth, handleSaveStorage } = useLocalStorage();

  return (
    <AppContext.Provider
      value={{
        auth,
        transactions,
        authenticate: (auth?: IAuth) => {
          setAuth(auth);
          handleSaveStorage(auth);
        },
        addTransaction: (transaction: Transaction) => {
          setTransactions((prev) => [...prev, transaction]);
        },
        setTransactions: setTransactions,
        removeTransaction: (id: string) => {
          setTransactions((prev) => prev.filter((t) => t._id !== id));
        },
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
};
