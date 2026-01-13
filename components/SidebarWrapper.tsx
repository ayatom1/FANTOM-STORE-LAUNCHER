"use client";

import { useUser } from "@/context/UserContext";
import Sidebar from "./Sidebar";

export default function SidebarWrapper() {
    const { setLoginOpen } = useUser();
    return <Sidebar setLoginOpen={setLoginOpen} />;
}
