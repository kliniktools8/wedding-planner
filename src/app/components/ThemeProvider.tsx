
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useSyncExternalStore,
    type ReactNode,
} from "react";

export type Theme = "light" | "dark";

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    resolvedTheme: "light" | "dark";
}

const ThemeContext = createContext<ThemeContextType | undefined>(
    undefined
);

const STORAGE_KEY = "wedding-planner-theme";

let fallbackTheme: Theme | null = null;

const isValidTheme = (value: string | null): value is Theme =>
    value === "light" || value === "dark";

// Mengikuti perubahan tema dari localStorage
const subscribeToTheme = (callback: () => void) => {
    const handleStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === STORAGE_KEY) {
            fallbackTheme = null;
            callback();
        }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("wedding-planner-theme-change", callback);

    return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("wedding-planner-theme-change", callback);
    };
};

const getThemeSnapshot = (): Theme => {
    if (fallbackTheme !== null) {
        return fallbackTheme;
    }

    try {
        const savedTheme = localStorage.getItem(STORAGE_KEY);

        if (isValidTheme(savedTheme)) {
            return savedTheme;
        }
    } catch {
        // Abaikan jika storage tidak tersedia (mis. mode private tertentu).
    }

    // Fallback ke Light Mode termasuk jika penyimpanan lama bernilai "system".
    return "light";
};

const getServerThemeSnapshot = (): Theme => "light";

export function ThemeProvider({ children }: { children: ReactNode }) {
    const theme = useSyncExternalStore(
        subscribeToTheme,
        getThemeSnapshot,
        getServerThemeSnapshot
    );

    // Mengubah tema dan menyimpannya (dengan fallback memori bila storage gagal)
    const setTheme = useCallback((newTheme: Theme) => {
        try {
            localStorage.setItem(STORAGE_KEY, newTheme);
            fallbackTheme = null;
        } catch {
            fallbackTheme = newTheme;
        }

        window.dispatchEvent(
            new Event("wedding-planner-theme-change")
        );
    }, []);

    // Migrasi nilai penyimpanan lama ("system") ke "light" dan sinkronkan fallback memori
    useEffect(() => {
        try {
            const savedTheme = localStorage.getItem(STORAGE_KEY);
            if (savedTheme === "system") {
                localStorage.setItem(STORAGE_KEY, "light");
            }
            if (fallbackTheme !== null) {
                localStorage.setItem(STORAGE_KEY, fallbackTheme);
                fallbackTheme = null;
            }
        } catch {
            // Abaikan jika storage masih diblokir.
        }
    }, [theme]);

    // Menentukan tema yang aktif
    const resolvedTheme: "light" | "dark" = theme;

    // Menerapkan tema ke HTML
    useEffect(() => {
        const isDark = resolvedTheme === "dark";

        document.documentElement.classList.toggle("dark", isDark);
        document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    }, [resolvedTheme]);

    const value = useMemo(
        () => ({
            theme,
            setTheme,
            resolvedTheme,
        }),
        [theme, setTheme, resolvedTheme]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            "useTheme harus digunakan di dalam ThemeProvider"
        );
    }

    return context;
}
