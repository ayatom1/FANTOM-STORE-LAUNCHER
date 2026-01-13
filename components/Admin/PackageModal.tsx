"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, updateDoc, doc } from "firebase/firestore";
import styles from "./Modal.module.css";
import { FaTimes, FaLink } from "react-icons/fa";
import { Package } from "@/app/admin/packages/page";

type CategoryOption = { id: string; name: string };

interface Props {
    onClose: () => void;
    packageToEdit?: Package | null;
}

export default function PackageModal({ onClose, packageToEdit }: Props) {
    // Form State
    const [name, setName] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [price, setPrice] = useState("");
    const [currencyType, setCurrencyType] = useState<"M" | "K" | "B" | "None">("None");
    const [purchaseLimit, setPurchaseLimit] = useState<"Unlimited" | "OneBuy">("Unlimited");
    const [imageUrl, setImageUrl] = useState("");

    // App State
    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [loading, setLoading] = useState(false);

    // Load Categories for dropdown
    useEffect(() => {
        const fetchCats = async () => {
            const snap = await getDocs(collection(db, "categories"));
            setCategories(snap.docs.map(d => ({ id: d.id, name: d.data().name })));
        };
        fetchCats();
    }, []);

    // Load editing data
    useEffect(() => {
        if (packageToEdit) {
            setName(packageToEdit.name);
            setCategoryId(packageToEdit.categoryId);
            setPrice(packageToEdit.price.toString());
            setCurrencyType(packageToEdit.currencyType);
            setPurchaseLimit(packageToEdit.purchaseLimit);
            setImageUrl(packageToEdit.imageUrl);
        }
    }, [packageToEdit]);

    const handleSubmit = async () => {
        if (!name || !categoryId || !imageUrl || !price) return;
        setLoading(true);

        try {
            const packageData = {
                name,
                categoryId,
                price: parseFloat(price),
                currencyType,
                purchaseLimit,
                imageUrl,
                isActive: true // Default active
            };

            if (packageToEdit) {
                // Update
                const ref = doc(db, "packages", packageToEdit.id);
                await updateDoc(ref, packageData);
            } else {
                // Create
                await addDoc(collection(db, "packages"), {
                    ...packageData,
                    createdAt: new Date()
                });
            }

            onClose();
        } catch (error) {
            console.error("Error saving package:", error);
            alert("Error saving package.");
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
                    <h3>{packageToEdit ? "Edit Package" : "Add Package"}</h3>
                    <button onClick={onClose}><FaTimes /></button>
                </header>

                <div className={styles.body}>
                    <div className={styles.inputGroup}>
                        <label>Package Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Category</label>
                        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                            <option value="">Select Category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div className={styles.inputGroup} style={{ flex: 1 }}>
                            <label>Price</label>
                            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
                        </div>
                        <div className={styles.inputGroup} style={{ width: '100px' }}>
                            <label>Currency</label>
                            <select
                                value={currencyType}
                                onChange={(e) => setCurrencyType(e.target.value as "M" | "K" | "B" | "None")}
                            >
                                <option value="None">None</option>
                                <option value="M">M</option>
                                <option value="K">K</option>
                                <option value="B">B</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Purchase Limit</label>
                        <select
                            value={purchaseLimit}
                            onChange={(e) => setPurchaseLimit(e.target.value as "Unlimited" | "OneBuy")}
                        >
                            <option value="Unlimited">Unlimited</option>
                            <option value="OneBuy">One Buy (Per Account)</option>
                        </select>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Image URL (Link)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                type="text"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="https://imgur.com/..."
                                style={{ flex: 1 }}
                            />
                            {imageUrl && <img src={imageUrl} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />}
                        </div>
                    </div>
                </div>

                <footer className={styles.footer}>
                    <button onClick={onClose} className={styles.cancelBtn}>Cancel</button>
                    <button
                        onClick={handleSubmit}
                        className={styles.saveBtn}
                        disabled={loading || !name || !categoryId || !imageUrl || !price}
                    >
                        {loading ? "Saving..." : "Finish"}
                    </button>
                </footer>
            </motion.div>
        </div>
    );
}
