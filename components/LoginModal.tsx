"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useUser } from "@/context/UserContext";
import styles from "./LoginModal.module.css";
import { FaExclamationTriangle } from "react-icons/fa";

export default function LoginModal() {
    const { isLoginOpen, setLoginOpen, login } = useUser();
    const [inputName, setInputName] = useState("");

    if (!isLoginOpen) return null;

    const handleSubmit = () => {
        if (!inputName.trim()) return;
        login(inputName);
    };

    return (
        <AnimatePresence>
            <motion.div
                className={styles.overlay}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setLoginOpen(false)}
            >
                <motion.div
                    className={styles.modal}
                    initial={{ scale: 0.8, opacity: 0, y: 50 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <h2>Login User Minecraft</h2>

                    <div className={styles.inputGroup}>
                        <input
                            type="text"
                            placeholder="Enter Minecraft Username"
                            value={inputName}
                            onChange={(e) => setInputName(e.target.value)}
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.warningBox}>
                        <FaExclamationTriangle className={styles.warningIcon} />
                        <p>
                            We bear no responsibility for any error in the Minecraft bot's name.
                            We will deliver a product with a name written on it.
                            This is a warning from the administration.
                        </p>
                    </div>

                    <button onClick={handleSubmit} className={styles.finishBtn}>
                        Finish
                    </button>

                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
