// Demo app state, kept only in React memory: it resets on reload. No real login, payment or server.
import { createContext, useContext, useMemo, useState } from "react";
import { recentReports, userByRole, SELLER_ROLES } from "./data";

export const FREE_REPORTS = 2;
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [role, setRole] = useState("consumer");
  const [loggedIn, setLoggedIn] = useState(false);
  const [phone, setPhone] = useState("");
  const [verified, setVerified] = useState(false);
  const [plan, setPlan] = useState("basic"); // basic | personal | business | b2b
  const [unlocked, setUnlocked] = useState(() => new Set()); // deep analyses opened this week
  const [reports, setReports] = useState(recentReports);

  const value = useMemo(() => {
    const premium = plan !== "basic";
    const business = plan === "business" || plan === "b2b";
    const used = unlocked.size;
    const left = premium ? Infinity : Math.max(0, FREE_REPORTS - used);
    return {
      role,
      setRole,
      user: userByRole(role),
      isSeller: SELLER_ROLES.includes(role),
      loggedIn,
      phone,
      login: (num, r) => {
        setPhone(num);
        setRole(r);
        setLoggedIn(true);
      },
      logout: () => {
        setLoggedIn(false);
        setVerified(false);
        setPhone("");
      },
      verified,
      verify: () => setVerified(true),
      plan,
      setPlan,
      premium,
      business,
      used,
      left,
      /** Has this deep analysis already been opened (or is the user premium)? */
      isOpen: (key) => premium || unlocked.has(key),
      /** Open a deep analysis: uses one free report unless already open. Returns false when the limit is reached. */
      open: (key) => {
        if (premium || unlocked.has(key)) return true;
        if (unlocked.size >= FREE_REPORTS) return false;
        setUnlocked((s) => new Set(s).add(key));
        return true;
      },
      reports,
      addReport: (r) => setReports((list) => [r, ...list]),
      resetDemo: () => {
        setUnlocked(new Set());
        setPlan("basic");
        setReports(recentReports);
      },
    };
  }, [role, loggedIn, phone, verified, plan, unlocked, reports]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
