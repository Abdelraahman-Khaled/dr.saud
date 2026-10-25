'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useState } from 'react';

const MenuContext = createContext(null);

// Shares the mobile menu's open state between the header and the floating WhatsApp button.
export function MenuProvider({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close the menu after navigating to another page.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  return <MenuContext.Provider value={{ open, setOpen }}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  return useContext(MenuContext);
}
