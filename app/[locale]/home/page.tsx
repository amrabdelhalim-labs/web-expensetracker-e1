"use client";
import React from "react";
import classes from "./home.module.css";
import IncomeExpense from "./components/IncomeExpense";
import History from "./components/History";
import AddTransaction from "./components/AddTransaction";
import { useAppContext } from "../AppContext";
import { getTransactions } from "../libs/requests";

import { useTranslations, useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";

export default function HomePage() {
    const globalState = useAppContext();
    const auth = globalState.auth;
    const authenticate = globalState.authenticate;
    const setTransactions = globalState.setTransactions;

    const t = useTranslations("Home");
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();

    // Redirect to login if not authenticated, but wait for hydration
    React.useEffect(() => {
        // undefined means not hydrated yet
        if (auth === undefined) return;
        if (!auth.token) {
            authenticate(undefined);
            router.replace(`/${locale}/login`);
        }
    }, [auth, authenticate, locale, router]);

    React.useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const response = await getTransactions(auth?.token);

                if (response?.message === "You are not authenticated") {
                    authenticate(undefined);
                    router.replace(`/${locale}/login`);
                    return;
                }

                setTransactions(Array.isArray(response) ? response : []);
            } catch (error) {
                console.error("Failed to fetch transactions:", error);
                authenticate(undefined);
                router.replace(`/${locale}/login`);
            }
        };

        if (auth?.token) {
            fetchTransactions();
        }
        // re-run when token becomes available after hydration
    }, [auth?.token, authenticate, locale, router, setTransactions]);

    const logout = () => {
        globalState?.authenticate(undefined);
        router.push(`/${locale}/login`);
    };
    const handleChangeLanguage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newPathname = pathname.replace(locale, e.target.value);
        
        router.replace(newPathname);
    };

    return (
        <div className={classes["dashboard-layout"]}>
            <nav className={classes["nav"]}>
                <select onChange={handleChangeLanguage} defaultValue={locale}>
                    <option value="en">English</option>
                    <option value="ar">Arabic</option>
                </select>
                <button onClick={logout} className={classes["logout"]}>
                    {t("logout")}
                </button>
            </nav>
            <h1 className={classes["dashboard__title"]}>
                {t("title")} - {globalState?.auth?.user.username}
            </h1>

            <div className={classes["dashboard-body"]}>
                <div className={classes["dashboard__balance-container"]}>
                    <h2 className={classes["dashboard__balance-title"]}>
                        {t("yourBalance")}
                    </h2>
                    <h1 className={classes["dashboard__balance-price"]}>
                        $
                        {Array.isArray(globalState?.transactions)
                            ? globalState.transactions.reduce((acc, t) => acc + t.amount, 0)
                            : 0}
                    </h1>
                    <IncomeExpense />
                </div>

                <div className={classes["dashboard__history-transaction-container"]}>
                    <div className={classes["dashboard__history-container"]}>
                        <h3 className={classes["dashboard__history-title"]}>
                            {t("history")}
                        </h3>
                        <History
                            transactions={Array.isArray(globalState?.transactions) ? globalState.transactions : []}
                        />
                    </div>

                    <div className={classes["dashboard__transaction-container"]}>
                        <h3 className={classes["dashboard__transaction-title"]}>
                            {t("addNewTransaction")}
                        </h3>
                        <AddTransaction />
                    </div>
                </div>
            </div>
        </div>
    );
};
