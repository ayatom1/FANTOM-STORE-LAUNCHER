"use client"; // force update

import { motion } from "framer-motion";
import { FaHome, FaShoppingCart, FaUser, FaCog, FaBoxOpen, FaLayerGroup, FaKey, FaGift } from "react-icons/fa";
import styles from "./Sidebar.module.css";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { useUser } from "@/context/UserContext";
import RedeemModal from "@/components/RedeemModal";

export type Category = {
    id: string;
    name: string;
    imageUrl: string;
};

export default function Sidebar({ setLoginOpen }: { setLoginOpen: (open: boolean) => void }) {
    const pathname = usePathname();
    const [categories, setCategories] = useState<Category[]>([]);
    const { username, isAdmin, logout } = useUser();

    // New States
    const [menuOpen, setMenuOpen] = useState(false);
    const [isRedeemOpen, setIsRedeemOpen] = useState(false);

    useEffect(() => {
        const q = query(collection(db, "categories"), orderBy("name"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setCategories(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
        });
        return () => unsubscribe();
    }, []);

    return (
        <motion.aside
            className={styles.sidebar}
            initial={{ x: -100 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className={styles.logo}>
                <h1>FANTOM <span>STORE</span></h1>
            </div>

            <nav className={styles.nav}>
                <div className={styles.sectionTitle}>Menu</div>
                <Link href="/" className={`${styles.navItem} ${pathname === "/" ? styles.active : ""}`}>
                    <FaHome /> <span>Home</span>
                </Link>

                <div className={styles.sectionTitle}>Categories</div>
                {categories.map((cat) => (
                    <Link key={cat.id} href={`/category?id=${cat.id}`} className={`${styles.navItem} ${pathname === '/category' && window.location.search.includes(cat.id) ? styles.active : ""}`}>
                        <FaLayerGroup /> <span>{cat.name}</span>
                    </Link>
                ))}

                {isAdmin && (
                    <>
                        <div className={styles.sectionTitle}>Admin</div>
                        <Link href="/admin" className={`${styles.navItem} ${styles.admin}`}>
                            <FaCog /> <span>Admin Panel</span>
                        </Link>
                    </>
                )}
            </nav>

            <div className={styles.footer}>
                {username ? (
                    <div className={styles.userProfile} onClick={() => setMenuOpen(!menuOpen)}>
                        <div className={styles.avatar}>
                            <img src={`https://minotar.net/avatar/${username}/40`} alt="Skin" />
                        </div>
                        <div className={styles.userInfo}>
                            <span>{username}</span>
                            <small>Click for Menu</small>
                        </div>

                        {menuOpen && (
                            <motion.div
                                className={styles.userMenu}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                onClick={(e) => e.stopPropagation()} // Prevent bubble up
                            >
                                <button onClick={() => { setMenuOpen(false); setIsRedeemOpen(true); }}>
                                    <FaGift /> Redeem Code
                                </button>
                                <button >
                                    <FaCog /> Settings
                                </button>
                                <button onClick={logout} className={styles.menuLogout}>
                                    Logout
                                </button>
                            </motion.div>
                        )}
                    </div>
                ) : (
                    <button onClick={() => setLoginOpen(true)} className={styles.loginBtn}>
                        <FaUser /> <span>Login Minecraft</span>
                    </button>
                )}
            </div>

            {isRedeemOpen && <RedeemModal onClose={() => setIsRedeemOpen(false)} />}
        </motion.aside>
    );
}
