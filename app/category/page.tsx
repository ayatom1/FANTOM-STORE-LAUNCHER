"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Package } from "@/app/admin/packages/page";
import ProductCard from "../../components/Store/ProductCard";
import styles from "./category.module.css";
import { motion } from "framer-motion";

function CategoryContent() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const [packages, setPackages] = useState<Package[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        const fetchPackages = async () => {
            setLoading(true);
            try {
                const q = query(collection(db, "packages"), where("categoryId", "==", id));
                const snap = await getDocs(q);
                const packs = snap.docs.map(d => ({ id: d.id, ...d.data() } as Package));
                setPackages(packs);
            } catch (err) {
                console.error("Error fetching packages:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPackages();
    }, [id]);

    if (loading) return <div className="p-10 text-center">Loading...</div>;

    return (
        <div className={styles.container}>
            <motion.div
                className={styles.grid}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                {packages.length > 0 ? (
                    packages.map((pkg) => (
                        <ProductCard key={pkg.id} pkg={pkg} />
                    ))
                ) : (
                    <div className={styles.empty}>No packages found in this category.</div>
                )}
            </motion.div>
        </div>
    );
}

export default function CategoryPage() {
    return (
        <Suspense fallback={<div>Loading Category...</div>}>
            <CategoryContent />
        </Suspense>
    );
}
