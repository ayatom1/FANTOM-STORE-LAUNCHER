"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { FaPlus, FaEdit, FaTrash, FaPause, FaPlay } from "react-icons/fa";
import styles from "./packages.module.css";
import PackageModal from "@/components/Admin/PackageModal";
import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";

export type Package = {
    id: string;
    name: string;
    categoryId: string;
    price: number;
    currencyType: "M" | "K" | "B" | "None";
    purchaseLimit: "Unlimited" | "OneBuy";
    imageUrl: string;
    isActive?: boolean;
};

export default function PackagesPage() {
    const [packages, setPackages] = useState<Package[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [packageToEdit, setPackageToEdit] = useState<Package | null>(null);
    const { isAdmin, username } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (username && !isAdmin) router.push("/");
    }, [username, isAdmin, router]);

    useEffect(() => {
        const q = query(collection(db, "packages"), orderBy("name"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const packs = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Package[];
            setPackages(packs);
        });
        return () => unsubscribe();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this package?")) {
            await deleteDoc(doc(db, "packages", id));
        }
    };

    const handleToggleStatus = async (pkg: Package) => {
        const ref = doc(db, "packages", pkg.id);
        await updateDoc(ref, { isActive: !pkg.isActive });
    };

    const openEditModal = (pkg: Package) => {
        setPackageToEdit(pkg);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setPackageToEdit(null);
    };

    if (!isAdmin) return null;

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Package Manager</h1>
                <button onClick={() => { setPackageToEdit(null); setIsModalOpen(true); }} className={styles.addBtn}>
                    <FaPlus /> Add Package
                </button>
            </header>

            <div className={styles.grid}>
                {packages.map((pkg) => (
                    <div key={pkg.id} className={`${styles.card} ${pkg.isActive === false ? styles.disabled : ''}`}>
                        <div className={styles.imageWrapper}>
                            <img src={pkg.imageUrl} alt={pkg.name} />
                            {pkg.isActive === false && <div className={styles.badge}>Disabled</div>}
                        </div>
                        <div className={styles.cardInfo}>
                            <h3>{pkg.name}</h3>
                            <div className={styles.priceTag}>
                                {pkg.price > 0 ? `${pkg.price}${pkg.currencyType !== "None" ? pkg.currencyType : ""}` : "Free"}
                            </div>
                            <span className={styles.limitBadge}>{pkg.purchaseLimit}</span>

                            <div className={styles.actions}>
                                <button onClick={() => openEditModal(pkg)} title="Edit"><FaEdit /></button>
                                <button onClick={() => handleToggleStatus(pkg)} title={pkg.isActive === false ? "Enable" : "Disable"}>
                                    {pkg.isActive === false ? <FaPlay /> : <FaPause />}
                                </button>
                                <button onClick={() => handleDelete(pkg.id)} className={styles.deleteBtn} title="Delete"><FaTrash /></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && <PackageModal onClose={closeModal} packageToEdit={packageToEdit || undefined} />}
        </div>
    );
}
