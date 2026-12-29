"use client";

import { useCallback, useRef } from "react";

export type UploadBoxProps = {
    label?: string;
    accept?: string;
    onFile: (file: File) => void;
    aspectClassName?: string;
    boxClassName?: string;
};

export default function UploadBox({ label = "drag or upload image", accept = "image/*", onFile, aspectClassName = "aspect-[4/3]", boxClassName }: UploadBoxProps) {
    const inputRef = useRef<HTMLInputElement | null>(null);

    const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
    }, [onFile]);

    const onClick = () => inputRef.current?.click();

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) onFile(f);
    };

    return (
        <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={onClick}
            className={`w-full ${boxClassName ?? aspectClassName} bg-mercury border-1 border-night-sky/20 flex items-center justify-center cursor-pointer select-none`}
        >
            <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={onChange} />
            <span className="text-[12px] tracking-[0.12em] text-night-sky/80">{label}</span>
        </div>
    );
}

