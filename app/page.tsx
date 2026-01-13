"use client";

import { motion } from "framer-motion";

export default function Home() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '80vh',
      textAlign: 'center',
      color: '#fff'
    }}>
      <motion.h1
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
        style={{ fontSize: '4rem', fontWeight: 800, marginBottom: '20px' }}
      >
        WELCOME TO <span style={{ color: 'var(--color-accent)', textShadow: '0 0 20px var(--color-accent-glow)' }}>FANTOM STORE</span>
      </motion.h1>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{ fontSize: '1.2rem', color: 'var(--color-text-secondary)', maxWidth: '600px' }}
      >
        Select a category from the sidebar to browse our exclusive packages.
        Login with your Minecraft name to get started.
      </motion.p>
    </div>
  );
}
