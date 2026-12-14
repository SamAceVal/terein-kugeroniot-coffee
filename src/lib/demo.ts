/** Demo mode: sample data, a "demo" banner, no real M-Pesa charges, hidden from search engines. */
export const isDemo = () => process.env.DEMO_MODE === "yes";
