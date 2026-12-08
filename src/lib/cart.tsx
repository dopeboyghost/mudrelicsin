import { createContext, useContext, useEffect, useRef, useState } from "react";
import { wearableById } from "@/data/wearables";

const KEY = "mr-cart";

type Cart = {
  ids: string[];
  count: number;
  has: (id: string) => boolean;
  add: (id: string) => void;
  decrement: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<Cart>({
  ids: [],
  count: 0,
  has: () => false,
  add: () => {},
  decrement: () => {},
  remove: () => {},
  clear: () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const idsRef = useRef(ids);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      if (Array.isArray(parsed)) {
        const restored = parsed.filter((id) => typeof id === "string");
        idsRef.current = restored;
        setIds(restored);
      }
    } catch {
      idsRef.current = [];
      setIds([]);
    }
  }, []);

  function write(next: string[]) {
    idsRef.current = next;
    setIds(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  const value: Cart = {
    ids,
    count: ids.length,
    has: (id) => ids.includes(id),
    add: (id) => {
      const current = idsRef.current;
      if (current.includes(id) && !wearableById(id)) return;
      write([...current, id]);
    },
    decrement: (id) => {
      const current = idsRef.current;
      const index = current.lastIndexOf(id);
      if (index < 0) return;
      write(current.filter((_, itemIndex) => itemIndex !== index));
    },
    remove: (id) => write(idsRef.current.filter((item) => item !== id)),
    clear: () => write([]),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
