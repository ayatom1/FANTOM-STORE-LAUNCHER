"use client";

import { motion } from "framer-motion";
import { Package } from "@/app/admin/packages/page";
import { useCart } from "@/context/CartContext";
import styles from "./ProductCard.module.css";
import { FaShoppingCart } from "react-icons/fa";

export default function ProductCard({ pkg }: { pkg: Package }) {
    const { addToCart } = useCart();

    return (
        <motion.div
            className={styles.card}
            whileHover={{ y: -10, boxShadow: "0 10px 30px rgba(207, 0, 0, 0.2)" }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
        >
            <div className={styles.imageWrapper}>
                <img src={pkg.imageUrl} alt={pkg.name} />
                <div className={styles.overlay} />
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>{pkg.name}</h3>
                <div className={styles.price}>
                    {pkg.price > 0 ? `${pkg.price}${pkg.currencyType !== "None" ? pkg.currencyType : ""}` : "FREE"}
                </div>

                <button className={styles.buyBtn} onClick={() => addToCart({ ...pkg, quantity: 1 })}>
                    <FaShoppingCart /> Buy Now
                </button>
            </div>
        </motion.div>
    );
}
