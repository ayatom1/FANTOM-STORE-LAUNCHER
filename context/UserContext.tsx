"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface UserContextType {
    username: string | null;
    setUsername: (name: string | null) => void;
    isAdmin: boolean;
    isLoginOpen: boolean;
    setLoginOpen: (open: boolean) => void;
    login: (name: string) => void;
    logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const [username, setUsernameState] = useState<string | null>(null);
    const [isLoginOpen, setLoginOpen] = useState(false);

    // Check Local Storage
    useEffect(() => {
        const saved = localStorage.getItem("fantom_user");
        if (saved) setUsernameState(saved);
    }, []);

    const login = (name: string) => {
        setUsernameState(name);
        localStorage.setItem("fantom_user", name);
        setLoginOpen(false);
    };

    const logout = () => {
        setUsernameState(null);
        localStorage.removeItem("fantom_user");
    };

    const isAdmin = username === "AYATO_OFF";

    return (
        <UserContext.Provider
            value={{
                username,
                setUsername: setUsernameState,
                isAdmin,
                isLoginOpen,
                setLoginOpen,
                login,
                logout,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error("useUser must be used within a UserProvider");
    }
    return context;
};
