import { track } from "@/lib/track";
import React, { createContext, startTransition, useContext, useEffect, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Set up listener BEFORE getting session (per best practices)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // A Google/Apple sign-up never passes through the Signup form, so count a brand-new account here once.
        const u = session?.user;
        if (_event === "SIGNED_IN" && u?.created_at && Date.now() - new Date(u.created_at).getTime() < 10 * 60 * 1000) {
          const flag = `tpp_signup_tracked_${u.id}`;
          try {
            if (!localStorage.getItem(flag)) {
              localStorage.setItem(flag, "1");
              const provider = (u.app_metadata as any)?.provider;
              if (provider && provider !== "email") track("signup", { method: provider });
            }
          } catch { /* storage blocked */ }
        }
        // A transition: a prerendered page may still be hydrating its lazy route; an urgent update
        // here would make React throw the server HTML away and client-render (a visible flash).
        startTransition(() => {
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
        });
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      startTransition(() => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      });
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
