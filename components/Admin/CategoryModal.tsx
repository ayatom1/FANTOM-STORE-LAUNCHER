"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";
import styles from "./Modal.module.css";
import { FaTimes, FaLink } from "react-icons/fa";
import { Category } from "@/app/admin/categories/page";

interface Props {
    onClose: () => void;
    categoryToEdit?: Category | null;
}

export default function CategoryModal({ onClose, categoryToEdit }: Props) {
    const [name, setName] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (categoryToEdit) {
            setName(categoryToEdit.name);
            setImageUrl(categoryToEdit.imageUrl);
        }
    }, [categoryToEdit]);

    const handleSubmit = async () => {
        if (!name || !imageUrl) return;
        setLoading(true);

        try {
            if (categoryToEdit) {
                // Update existing
                const ref = doc(db, "categories", categoryToEdit.id);
                await updateDoc(ref, { name, imageUrl });
            } else {
                // Create new
                await addDoc(collection(db, "categories"), {
                    name,
                    imageUrl,
                    createdAt: new Date(),
                    isActive: true // Default active
                });
            }

            onClose();
        } catch (error) {
            console.error("Error saving category:", error);
            alert("Failed to save category.");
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
                    <h3>{categoryToEdit ? "Edit Category" : "Add Category"}</h3>
                    <button onClick={onClose}><FaTimes /></button>
                </header>

                <div className={styles.body}>
                    <div className={styles.inputGroup}>
                        <label>Category Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Ranks"
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Image URL (Link)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                type="text"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="https://example.com/image.png"
                                style={{ flex: 1 }}
                            />
                            {imageUrl && <img src={imageUrl} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />}
                        </div>
                        <small style={{ color: '#666', fontSize: '10px' }}>* Use a direct link from Discord, Imgur, or direct upload.</small>
                    </div>
                </div>

                <footer className={styles.footer}>
                    <button onClick={onClose} className={styles.cancelBtn}>Cancel</button>
                    <button
                        onClick={handleSubmit}
                        className={styles.saveBtn}
                        disabled={loading || !name || !imageUrl}
                    >
                        {loading ? "Saving..." : "Finish"}
                    </button>
                </footer>
            </motion.div>
        </div>
    );
}
