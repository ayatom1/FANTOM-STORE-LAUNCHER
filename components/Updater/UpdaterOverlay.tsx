"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaDownload, FaCheck, FaSpinner, FaRocket } from "react-icons/fa";
const { ipcRenderer } = typeof window !== 'undefined' ? (window as any).require('electron') : { ipcRenderer: null };

export default function UpdaterOverlay() {
    const [status, setStatus] = useState<"checking" | "available" | "downloading" | "ready" | "none" | "error">("checking");
    const [progress, setProgress] = useState(0);
    const [version, setVersion] = useState("");
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (!ipcRenderer) {
            setIsVisible(false); // Not electron
            return;
        }

        // Listeners
        ipcRenderer.on('checking_update', () => setStatus('checking'));

        ipcRenderer.on('update_available', (_event: any, info: any) => {
            setStatus('available');
            setVersion(info?.version || "New");
        });

        ipcRenderer.on('update_not_available', () => {
            setStatus('none');
            setTimeout(() => setIsVisible(false), 2000); // Hide after brief delay
        });

        ipcRenderer.on('update_progress', (_event: any, data: any) => {
            setStatus('downloading');
            setProgress(Math.round(data.percent));
        });

        ipcRenderer.on('update_downloaded', () => {
            setStatus('ready');
            // Auto restart after 3 seconds or button press
            setTimeout(() => {
                ipcRenderer.send('restart_app');
            }, 3000);
        });

        ipcRenderer.on('update_error', () => {
            setStatus('error');
            setTimeout(() => setIsVisible(false), 3000);
        });

        // Trigger check
        ipcRenderer.send('check_update');

        return () => {
            ipcRenderer.removeAllListeners('checking_update');
            ipcRenderer.removeAllListeners('update_available');
            ipcRenderer.removeAllListeners('update_not_available');
            ipcRenderer.removeAllListeners('update_progress');
            ipcRenderer.removeAllListeners('update_downloaded');
            ipcRenderer.removeAllListeners('update_error');
        };
    }, []);

    const startDownload = () => {
        ipcRenderer.send('download_update');
    };

    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: '#000',
                    zIndex: 9999,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'white',
                    fontFamily: 'sans-serif'
                }}
            >
                <div style={{ textAlign: 'center', width: '300px' }}>
                    <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ fontSize: '48px', color: '#CF0000', marginBottom: '20px' }}
                    >
                        <FaRocket />
                    </motion.div>

                    {status === 'checking' && (
                        <div>
                            <h2 style={{ fontSize: '18px', marginBottom: '10px' }}>Checking for Updates...</h2>
                            <FaSpinner className="spin" style={{ fontSize: '24px', opacity: 0.5 }} />
                        </div>
                    )}

                    {status === 'available' && (
                        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                            <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>Update Found! v{version}</h2>
                            <button
                                onClick={startDownload}
                                style={{
                                    background: '#CF0000',
                                    color: 'white',
                                    border: 'none',
                                    padding: '12px 30px',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    marginTop: '20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    margin: '0 auto'
                                }}
                            >
                                <FaDownload /> Download Update
                            </button>
                        </motion.div>
                    )}

                    {status === 'downloading' && (
                        <div>
                            <h2 style={{ marginBottom: '15px' }}>Downloading... {progress}%</h2>
                            <div style={{ width: '100%', height: '6px', background: '#222', borderRadius: '3px', overflow: 'hidden' }}>
                                <motion.div
                                    style={{ height: '100%', background: '#CF0000' }}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {status === 'ready' && (
                        <div>
                            <h2 style={{ color: '#00ff00', marginBottom: '10px' }}>Download Complete!</h2>
                            <p style={{ color: '#888' }}>Restarting soon...</p>
                            <FaCheck style={{ fontSize: '30px', color: '#00ff00', marginTop: '20px' }} />
                        </div>
                    )}

                    {status === 'error' && (
                        <div>
                            <h2 style={{ color: '#ff4444' }}>Update Failed</h2>
                            <p style={{ color: '#888' }}>Continuing to app...</p>
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
