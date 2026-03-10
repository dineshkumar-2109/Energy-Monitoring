import React, { createContext, useState, useEffect } from 'react';

// Define the shape of your context
export const UserContext = createContext(null);

export function UserProvider({ children }) {
  // Load initial user from localStorage if available
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  // Whenever user changes, update localStorage
  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(user));
  }, [user]);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

