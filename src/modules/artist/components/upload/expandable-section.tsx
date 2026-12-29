import { ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

interface ExpandableSectionProps {
    title: string;
    isOpen: boolean;
    onToggle: () => void;
    children: ReactNode;
    showInfoIcon?: boolean;
    infoIconOnClick?: () => void;
}

const expandVariants = {
    collapsed: {
        height: 0,
        opacity: 0
    },
    expanded: {
        height: "auto",
        opacity: 1
    }
};

export function ExpandableSection({
    title,
    isOpen,
    onToggle,
    children,
    showInfoIcon = false,
    infoIconOnClick
}: ExpandableSectionProps) {
    return (
        <div className="py-5">
            <button
                type="button"
                className="w-full flex items-center text-base text-night-sky"
                onClick={onToggle}
            >
                <h3 className="text-black text-base font-normal leading-none">{title}</h3>
                {showInfoIcon && (
                    <Image
                        src="/icon/info_circle.svg"
                        alt="Info"
                        width={16}
                        height={16}
                        className="ml-2 opacity-50 flex-shrink-0"
                    />
                )}
                {infoIconOnClick && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            infoIconOnClick();
                        }}
                        className="ml-2 flex items-center justify-center hover:opacity-100 transition-opacity flex-shrink-0"
                        aria-label="Learn more"
                    >
                        <Image
                            src="/icon/info_circle.svg"
                            alt="Info"
                            width={16}
                            height={16}
                            className="opacity-50"
                        />
                    </button>
                )}
                <div className="flex-1"></div>
                <div className="flex items-center justify-center flex-shrink-0 gap-1.5">
                    {isOpen ? (
                        <Image src="/icon/minus_icon_red.svg" alt="collapse" width={18} height={18} />
                    ) : (
                        <Image src="/icon/plus_icon_red.svg" alt="expand" width={18} height={18} />
                    )}
                </div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial="collapsed"
                        animate="expanded"
                        exit="collapsed"
                        variants={expandVariants}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

