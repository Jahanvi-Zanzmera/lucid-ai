"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import AdminLuciChat from "./admin-luci-chat";

export default function AdminLuciButton() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-tangerine text-paper shadow-lg transition-shadow hover:shadow-xl overflow-hidden"
                aria-label="Chat with Luci Admin Assistant"
            >
                <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    className="relative w-full h-full flex items-center justify-center"
                >
                    <Image
                        src="/img/luci.svg"
                        alt="Luci"
                        width={56}
                        height={56}
                        className="w-full h-full object-contain"
                        priority
                    />
                </motion.div>
                {/* Pulse ring */}
                <motion.div
                    className="absolute inset-0 rounded-full border-2 border-tangerine"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
            </motion.button>

            <AdminLuciChat isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </>
    );
}
