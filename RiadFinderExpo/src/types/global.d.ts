// src/types/global.d.ts

// Redéfinir setTimeout et clearTimeout pour React Native
declare global {
    function setTimeout(callback: (value: (PromiseLike<unknown> | unknown)) => void, delay: number): number;
    function clearTimeout(id: number): void;
    function setInterval(callback: () => void, delay: number): number;
    function clearInterval(id: number): void;
}

export {};