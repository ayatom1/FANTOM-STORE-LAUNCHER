"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { FaPlus, FaTrash, FaEdit, FaPause, FaPlay } from "react-icons/fa"; // Added icons
import styles from "./categories.module.css";
import CategoryModal from "@/components/Admin/CategoryModal";
import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";

export type Category = {
    id: string;
    name: string;
    imageUrl: string;
    isActive?: boolean; // Added optional field
};

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null); // For editing
    const { isAdmin, username } = useUser();
    const router = useRouter();

    // Basic Auth Check
    useEffect(() => {
        if (username && !isAdmin) router.push("/");
    }, [username, isAdmin, router]);

    // Real-time listener
    useEffect(() => {
        const q = query(collection(db, "categories"), orderBy("name"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const cats = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Category[];
            setCategories(cats);
        });
        return () => unsubscribe();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this category?")) {
            await deleteDoc(doc(db, "categories", id));
        }
    };

    const handleToggleStatus = async (cat: Category) => {
        const ref = doc(db, "categories", cat.id);
        await updateDoc(ref, { isActive: !cat.isActive });
    };

    const openEditModal = (cat: Category) => {
        setCategoryToEdit(cat);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCategoryToEdit(null);
    }

    if (!isAdmin) return null;

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Category Manager</h1>
                <button onClick={() => { setCategoryToEdit(null); setIsModalOpen(true); }} className={styles.addBtn}>
                    <FaPlus /> Add Category
                </button>
            </header>

            <div className={styles.grid}>
                {categories.map((cat) => (
                    <div key={cat.id} className={`${styles.card} ${cat.isActive === false ? styles.disabled : ''}`}>
                        <div className={styles.imageWrapper}>
                            <img src={cat.imageUrl} alt={cat.name} />
                            {cat.isActive === false && <div className={styles.badge}>Disabled</div>}
                        </div>
                        <div className={styles.cardInfo}>
                            <h3>{cat.name}</h3>
                            <div className={styles.actions}>
                                <button onClick={() => openEditModal(cat)} title="Edit"><FaEdit /></button>
                                <button onClick={() => handleToggleStatus(cat)} title={cat.isActive === false ? "Enable" : "Disable"}>
                                    {cat.isActive === false ? <FaPlay /> : <FaPause />}
                                </button>
                                <button onClick={() => handleDelete(cat.id)} className={styles.deleteBtn} title="Delete"><FaTrash /></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && <CategoryModal onClose={closeModal} categoryToEdit={categoryToEdit} />}
        </div>
    );
}
