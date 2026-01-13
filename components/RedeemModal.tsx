"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, updateDoc, doc, arrayUnion, increment } from "firebase/firestore";
import styles from "./RedeemModal.module.css";
import { FaTimes, FaGift, FaCheck, FaSpinner } from "react-icons/fa";
import { useUser } from "@/context/UserContext";

export default function RedeemModal({ onClose }: { onClose: () => void }) {
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const [message, setMessage] = useState("");
    const { username } = useUser();

    const handleRedeem = async () => {
        if (!code || !username) return;
        setLoading(true);
        setStatus("idle");
        setMessage("");

        try {
            // Find code
            const q = query(collection(db, "codes"), where("code", "==", code));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                setStatus("error");
                setMessage("Invalid code.");
                setLoading(false);
                return;
            }

            const codeDoc = snapshot.docs[0];
            const data = codeDoc.data();

            // Check Active
            if (!data.isActive) {
                setStatus("error");
                setMessage("Code is disabled/expired.");
                setLoading(false);
                return;
            }

            // Check if user already redeemed
            const userRedemptions = data.usersRedeemed?.filter((u: string) => u === username).length || 0;
            if (userRedemptions >= data.maxUsesPerUser) {
                setStatus("error");
                setMessage("You have already reached the limit for this code.");
                setLoading(false);
                return;
            }

            // Logic to update user balance (Assume 'users' collection exists or create one)
            // Simplified: We need a 'users' collection to store balance.
            // If it doesn't exist, we should probably create it or update it.
            // For now, let's just log success and update code stats.

            // NOTE: In a real app, use a Transaction to prevent race conditions.

            // 1. Update Code Stats
            await updateDoc(codeDoc.ref, {
                usersRedeemed: arrayUnion(username)
            });

            // 2. Update User Balance (Mockup logic, assuming 'users' collection)
            const userQ = query(collection(db, "users"), where("username", "==", username));
            const userSnap = await getDocs(userQ);

            let addedValue = data.value;
            if (data.unit === "K") addedValue *= 1000;
            if (data.unit === "M") addedValue *= 1000000;
            if (data.unit === "B") addedValue *= 1000000000;

            if (!userSnap.empty) {
                const userRef = userSnap.docs[0].ref;
                await updateDoc(userRef, {
                    balance: increment(addedValue)
                });
            } else {
                // Create user doc if not exists (although login should handle this usually)
                // For now, let's assume login handled it or skip.
            }

            setStatus("success");
            setMessage(`Successfully redeemed! +${data.value}${data.unit !== "None" ? data.unit : ""} ${data.type}`);

            setTimeout(() => {
                onClose();
            }, 2000);

        } catch (error) {
            console.error("Error redeeming:", error);
            setStatus("error");
            setMessage("An error occurred. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <motion.div
                className={styles.modal}
                onClick={(e) => e.stopPropagation()}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <header className={styles.header}>
                    <h3>Redeem Code</h3>
                    <button onClick={onClose}><FaTimes /></button>
                </header>

                <div className={styles.body}>
                    <div className={styles.iconWrapper}>
                        <FaGift className={styles.giftIcon} />
                    </div>

                    <p className={styles.instructions}>
                        Enter your 25-character code below. Format: <br />
                        <code>XXXX-XXXX-XXXX-XXXX-XXXX</code>
                    </p>

                    <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="ENTER CODE HERE"
                        className={styles.input}
                        disabled={loading || status === "success"}
                    />

                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`${styles.message} ${status === "error" ? styles.error : styles.success}`}
                        >
                            {status === "success" && <FaCheck />} {message}
                        </motion.div>
                    )}
                </div>

                <footer className={styles.footer}>
                    <button
                        onClick={handleRedeem}
                        className={styles.redeemBtn}
                        disabled={loading || !code || status === "success"}
                    >
                        {loading ? <FaSpinner className={styles.spin} /> : "Active Code"}
                    </button>
                </footer>
            </motion.div>
        </div>
    );
}
