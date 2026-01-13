"use client";

import { ReactNode } from "react";
import { UserProvider } from "@/context/UserContext";
import { CartProvider } from "@/context/CartContext";
import SidebarWrapped from "./SidebarWrapper";
import LoginModal from "./LoginModal";
import CartContainer from "./Store/CartContainer";
import UpdaterOverlay from "./Updater/UpdaterOverlay";
import styles from "./ClientLayout.module.css";

export default function ClientLayout({ children }: { children: ReactNode }) {
    return (
        <UserProvider>
            <CartProvider>
                <div className={styles.container}>
                    <UpdaterOverlay />
                    <SidebarWrapped />
                    <main className={styles.mainContent}>
                        {children}
                    </main>
                    <LoginModal />
                    <CartContainer />
                </div>
            </CartProvider>
        </UserProvider>
    );
}
