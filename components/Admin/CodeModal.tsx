"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";
import styles from "./Modal.module.css";
import { FaTimes, FaRandom } from "react-icons/fa";

export type CodeType = "Money"; // Expandable later
export type CurrencyUnit = "M" | "K" | "B" | "None";

export interface CodeData {
    id?: string;
    code: string;
    type: CodeType;
    value: number;
    unit: CurrencyUnit;
    maxUsesPerUser: number;
    isActive: boolean;
}

interface Props {
    onClose: () => void;
    codeToEdit?: CodeData | null;
}

export default function CodeModal({ onClose, codeToEdit }: Props) {
    const [code, setCode] = useState("");
    const [type, setType] = useState<CodeType>("Money");
    const [value, setValue] = useState("");
    const [unit, setUnit] = useState<CurrencyUnit>("None");
    const [maxUses, setMaxUses] = useState("1");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (codeToEdit) {
            setCode(codeToEdit.code);
            setType(codeToEdit.type);
            setValue(codeToEdit.value.toString());
            setUnit(codeToEdit.unit);
            setMaxUses(codeToEdit.maxUsesPerUser.toString());
        }
    }, [codeToEdit]);

    const generateCode = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let result = "";
        for (let i = 0; i < 20; i++) { // 20 chars + 4 dashes = 24 chars appx. User said 25 chars.
            if (i > 0 && i % 4 === 0) result += "-";
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        // ensure format: XXXX-XXXX-XXXX-XXXX-XXXX (24 chars)
        // User asked for 25 chars + dashes? "25 حرف كبير و ارقام مع علامة - في كل اربعة حروف"
        // Let's do 5 groups of 5? Or 5 groups of 4?
        // "AAAA-BBBB-CCCC-DDDD-EEEE" = 24 chars.
        // Let's try to stick to standard 4-char blocks.

        // Re-reading logic: "random code from 25 uppercase chars and numbers with - every 4 chars"
        // standard key format is usually XXXXX-XXXXX... or XXXX-XXXX...
        // Let's generate a robust string.
        const segmentLength = 4;
        const numSegments = 5;
        const segments = [];
        for (let s = 0; s < numSegments; s++) {
            let seg = "";
            for (let c = 0; c < segmentLength; c++) {
                seg += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            segments.push(seg);
        }
        setCode(segments.join("-"));
    };

    const handleSubmit = async () => {
        if (!code || !value) return;
        setLoading(true);

        try {
            const data = {
                code,
                type,
                value: parseFloat(value),
                unit,
                maxUsesPerUser: parseInt(maxUses) || 1,
                isActive: true,
                usersRedeemed: [] // Initial state
            };

            if (codeToEdit && codeToEdit.id) {
                // Update
                await updateDoc(doc(db, "codes", codeToEdit.id), {
                    code,
                    type,
                    value: parseFloat(value),
                    unit,
                    maxUsesPerUser: parseInt(maxUses)
                });
            } else {
                // Create
                await addDoc(collection(db, "codes"), {
                    ...data,
                    createdAt: new Date()
                });
            }

            onClose();
        } catch (error) {
            console.error("Error saving code:", error);
            alert("Failed to save code. Maybe duplicate?");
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
                    <h3>{codeToEdit ? "Edit Code" : "Create Code Key"}</h3>
                    <button onClick={onClose}><FaTimes /></button>
                </header>

                <div className={styles.body}>
                    <div className={styles.inputGroup}>
                        <label>Code Key</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value.toUpperCase())}
                                placeholder="XXXX-XXXX-XXXX-XXXX"
                                style={{ flex: 1, letterSpacing: '2px', fontFamily: 'monospace' }}
                            />
                            <button onClick={generateCode} className={styles.actionBtn} title="Generate Random">
                                <FaRandom />
                            </button>
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Reward Type</label>
                        <select value={type} onChange={(e) => setType(e.target.value as CodeType)}>
                            <option value="Money">Money</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div className={styles.inputGroup} style={{ flex: 1 }}>
                            <label>Value</label>
                            <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="1000" />
                        </div>
                        <div className={styles.inputGroup} style={{ width: '120px' }}>
                            <label>Unit</label>
                            <select value={unit} onChange={(e) => setUnit(e.target.value as CurrencyUnit)}>
                                <option value="None">None</option>
                                <option value="K">K (Thousand)</option>
                                <option value="M">M (Million)</option>
                                <option value="B">B (Billion)</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Max Uses (Per User)</label>
                        <input
                            type="number"
                            value={maxUses}
                            onChange={(e) => setMaxUses(e.target.value)}
                            min="1"
                        />
                        <small style={{ color: '#666', fontSize: '10px' }}>How many times a single user can claim this.</small>
                    </div>

                </div>

                <footer className={styles.footer}>
                    <button onClick={onClose} className={styles.cancelBtn}>Cancel</button>
                    <button
                        onClick={handleSubmit}
                        className={styles.saveBtn}
                        disabled={loading || !code || !value}
                    >
                        {loading ? "Saving..." : "Create Code/Key"}
                    </button>
                </footer>
            </motion.div>
        </div>
    );
}
