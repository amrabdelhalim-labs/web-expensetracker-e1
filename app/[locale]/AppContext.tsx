"use client";
import {
  createContext,
  useCallback,
  useMemo,
  useState,
  useContext,
} from "react";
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

  const authenticate = useCallback(
    (nextAuth?: IAuth) => {
      setAuth(nextAuth);
      handleSaveStorage(nextAuth);
    },
    [handleSaveStorage, setAuth],
  );

  const addTransaction = useCallback((transaction: Transaction) => {
    setTransactions((previous) => [...previous, transaction]);
  }, []);

  const removeTransaction = useCallback((id: string) => {
    setTransactions((previous) =>
      previous.filter((transaction) => transaction._id !== id),
    );
  }, []);

  const value = useMemo(
    () => ({
      auth,
      transactions,
      authenticate,
      addTransaction,
      setTransactions,
      removeTransaction,
    }),
    [auth, transactions, authenticate, addTransaction, removeTransaction],
  );

  return (
    <AppContext.Provider value={value}>{children}</AppContext.Provider>
  );
}

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
};
