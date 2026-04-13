import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase/client';
import { getProfile } from '../supabase/queries';

const AdminAuthContext = createContext();
export const useAdminAuth = () => useContext(AdminAuthContext);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const verify = async (user) => {
    const { data } = await getProfile(user.id);
    if (data?.role === 'admin') {
      setAdmin(user);
      setProfile(data);
    } else {
      await supabase.auth.signOut();
      setAdmin(null);
      setProfile(null);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) verify(session.user);
      else setLoading(false);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) verify(session.user);
      else {
        setAdmin(null);
        setProfile(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const signIn = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error };
    const { data: prof } = await getProfile(data.user.id);
    if (prof?.role !== 'admin') {
      await supabase.auth.signOut();
      return { error: { message: 'Acces refuse - compte non administrateur.' } };
    }
    return { data };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setAdmin(null);
    setProfile(null);
  };

  const refreshProfile = () => admin && verify(admin);

  return (
    <AdminAuthContext.Provider value={{ admin, profile, loading, signIn, signOut, refreshProfile }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
