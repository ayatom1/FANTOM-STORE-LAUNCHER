"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/CartContext";
import styles from "./Cart.module.css";
import { FaShoppingCart, FaTrash, FaMinus, FaPlus, FaTimes } from "react-icons/fa";

export default function CartContainer() {
    const { cart, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart } = useCart();

    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

    if (cart.length === 0 && !isCartOpen) return null;

    return (
        <>
            {/* Floating Widget (Bottom Right) */}
            {!isCartOpen && cart.length > 0 && (
                <motion.button
                    className={styles.floatingWidget}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => setIsCartOpen(true)}
                    whileHover={{ scale: 1.1 }}
                >
                    <div className={styles.badge}>{totalItems}</div>
                    <FaShoppingCart />
                </motion.button>
            )}

            {/* Cart Modal (Center Screen) */}
            <AnimatePresence>
                {isCartOpen && (
                    <div className={styles.overlay} onClick={() => setIsCartOpen(false)}>
                        <motion.div
                            className={styles.modal}
                            onClick={(e) => e.stopPropagation()}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                        >
                            <header className={styles.header}>
                                <h2>Your Cart</h2>
                                <button onClick={() => setIsCartOpen(false)}><FaTimes /></button>
                            </header>

                            <div className={styles.cartList}>
                                {cart.length === 0 ? (
                                    <p className="text-center text-gray-500">Your cart is empty.</p>
                                ) : (
                                    cart.map((item) => (
                                        <div key={item.id} className={styles.cartItem}>
                                            <img src={item.imageUrl} alt={item.name} />
                                            <div className={styles.itemInfo}>
                                                <h4>{item.name}</h4>
                                                <span className={styles.itemPrice}>
                                                    {item.price > 0 ? `${item.price}${item.currencyType}` : "Free"}
                                                </span>
                                            </div>
                                            <div className={styles.controls}>
                                                <button onClick={() => updateQuantity(item.id, -1)}><FaMinus /></button>
                                                <span>{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, 1)}><FaPlus /></button>
                                            </div>
                                            <button onClick={() => removeFromCart(item.id)} className={styles.deleteBtn}>
                                                <FaTrash />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>

                            {cart.length > 0 && (
                                <footer className={styles.footer}>
                                    <button className={styles.checkoutBtn}>Checkout</button>
                                </footer>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
