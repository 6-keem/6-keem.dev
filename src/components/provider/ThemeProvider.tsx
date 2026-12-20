"use client";

import { ThemeProvider } from "next-themes";
import { ThemeProviderProps } from "next-themes";

export default function MyThemeProvider({
    children,
    ...props
}: ThemeProviderProps) {
    // The theme always follows the system. A new storage key makes choices
    // stored under the old "theme" key (from the removed switch) no longer apply.
    return (
        <ThemeProvider attribute={"class"} defaultTheme="system" storageKey="theme-system" {...props}>
            {children}
        </ThemeProvider>
    );
}
