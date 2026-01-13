"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { FaPlus, FaTrash, FaEdit, FaPause, FaPlay, FaCopy } from "react-icons/fa";
import styles from "./codes.module.css";
import CodeModal, { CodeData } from "@/components/Admin/CodeModal";
import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";

export default function CodesPage() {
    const [codes, setCodes] = useState<CodeData[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [codeToEdit, setCodeToEdit] = useState<CodeData | null>(null);
    const { isAdmin, username } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (username && !isAdmin) router.push("/");
    }, [username, isAdmin, router]);

    useEffect(() => {
        const q = query(collection(db, "codes"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as CodeData[];
            setCodes(data);
        });
        return () => unsubscribe();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm("Delete this code permanently?")) {
            await deleteDoc(doc(db, "codes", id));
        }
    };

    const handleToggleStatus = async (code: CodeData) => {
        if (!code.id) return;
        const ref = doc(db, "codes", code.id);
        await updateDoc(ref, { isActive: !code.isActive });
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        alert("Code copied!");
    };

    const openEditModal = (code: CodeData) => {
        setCodeToEdit(code);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCodeToEdit(null);
    };

    if (!isAdmin) return null;

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Codes Manager</h1>
                <button onClick={() => { setCodeToEdit(null); setIsModalOpen(true); }} className={styles.addBtn}>
                    <FaPlus /> Create Code Key
                </button>
            </header>

            <div className={styles.list}>
                {codes.map((code) => (
                    <div key={code.id} className={`${styles.row} ${code.isActive === false ? styles.disabled : ''}`}>
                        <div className={styles.codeInfo}>
                            <span className={styles.codeText} onClick={() => handleCopy(code.code)}>
                                {code.code} <FaCopy className={styles.copyIcon} />
                            </span>
                            <span className={styles.meta}>
                                Reward: <span className={styles.highlight}>{code.value}{code.unit !== "None" && code.unit}</span> ({code.type})
                            </span>
                            <span className={styles.meta}>Max Uses: {code.maxUsesPerUser}</span>
                        </div>

                        <div className={styles.actions}>
                            <button onClick={() => openEditModal(code)} title="Edit"><FaEdit /></button>
                            <button onClick={() => handleToggleStatus(code)} title={code.isActive === false ? "Resume" : "Pause"}>
                                {code.isActive === false ? <FaPlay /> : <FaPause />}
                            </button>
                            <button onClick={() => code.id && handleDelete(code.id)} className={styles.deleteBtn} title="Delete"><FaTrash /></button>
                        </div>
                    </div>
                ))}

                {codes.length === 0 && <p className={styles.empty}>No codes created yet.</p>}
            </div>

            {isModalOpen && <CodeModal onClose={closeModal} codeToEdit={codeToEdit} />}
        </div>
    );
}
