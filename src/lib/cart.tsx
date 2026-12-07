import { createContext, useContext, useEffect, useState } from "react";
import { wearableChain } from "@/data/catalog";

const KEY = "mr-cart";
const CHAIN_KEY = "mr-cart-chains";

type Cart = {
  ids: string[];
  count: number;
  has: (id: string) => boolean;
  chainedIds: string[];
  hasChain: (id: string) => boolean;
  setChain: (id: string, selected: boolean) => void;
  add: (id: string, chain?: boolean) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<Cart>({
  ids: [],
  count: 0,
  has: () => false,
  chainedIds: [],
  hasChain: () => false,
  setChain: () => {},
  add: () => {},
  remove: () => {},
  clear: () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [chainedIds, setChainedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      if (Array.isArray(parsed)) setIds(parsed.filter((id) => typeof id === "string"));
      const rawChains = localStorage.getItem(CHAIN_KEY);
      const parsedChains = rawChains ? (JSON.parse(rawChains) as unknown) : [];
      if (Array.isArray(parsedChains)) setChainedIds(parsedChains.filter((id) => typeof id === "string"));
    } catch {
      setIds([]);
      setChainedIds([]);
    }
  }, []);

  function write(next: string[]) {
    setIds(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function writeChains(next: string[]) {
    setChainedIds(next);
    localStorage.setItem(CHAIN_KEY, JSON.stringify(next));
  }

  const value: Cart = {
    ids,
    count: ids.length,
    has: (id) => ids.includes(id),
    chainedIds,
    hasChain: (id) => chainedIds.includes(id),
    setChain: (id, selected) => writeChains(selected ? [...new Set([...chainedIds, id])] : chainedIds.filter((item) => item !== id)),
    add: (id, chain = false) => {
      if (ids.includes(id)) return;
      write([...ids, id]);
      if (chain) writeChains([...new Set([...chainedIds, id])]);
    },
    remove: (id) => {
      write(ids.filter((item) => item !== id));
      writeChains(chainedIds.filter((item) => item !== id));
    },
    clear: () => {
      write([]);
      writeChains([]);
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
