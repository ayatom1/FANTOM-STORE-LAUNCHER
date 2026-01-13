"use client";

import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { FaTags, FaBox, FaKey } from "react-icons/fa";
import styles from "./admin.module.css";

export default function AdminPage() {
    const { isAdmin, username } = useUser();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Basic protection - redirect if not admin
        if (username && !isAdmin) {
            router.push("/");
        }
    }, [isAdmin, username, router]);

    if (!mounted) return null;

    if (!isAdmin) {
        return <div className="text-center mt-20">Access Denied</div>;
    }

    return (
        <div className={styles.container}>
            <motion.h1
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={styles.title}
            >
                Admin Dashboard
            </motion.h1>

            <div className={styles.grid}>
                <Link href="/admin/categories" className={styles.card}>
                    <div className={styles.icon}><FaTags /></div>
                    <h3>Categories</h3>
                    <p>Manage store categories</p>
                </Link>

                <Link href="/admin/packages" className={styles.card}>
                    <div className={styles.icon}><FaBox /></div>
                    <h3>Packages</h3>
                    <p>Manage products & prices</p>
                </Link>

                <Link href="/admin/codes" className={styles.card}>
                    <div className={styles.icon}><FaKey /></div>
                    <h3>Codes Key</h3>
                    <p>Manage redeem codes</p>
                </Link>
            </div>
        </div>
    );
}
