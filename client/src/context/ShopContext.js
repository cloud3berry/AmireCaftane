import { createContext, useContext, useEffect, useState } from 'react';
import { defaultShopInfo, mapShopSettings } from '../config/shop';
import { getShopSettings } from '../supabase/queries';

const ShopContext = createContext({
  shopInfo: defaultShopInfo,
  refreshShopInfo: async () => {},
});

export const useShop = () => useContext(ShopContext);

export const ShopProvider = ({ children }) => {
  const [shopInfo, setShopInfo] = useState(defaultShopInfo);

  const refreshShopInfo = async () => {
    const { data } = await getShopSettings();
    setShopInfo(mapShopSettings(data));
  };

  useEffect(() => {
    refreshShopInfo();
  }, []);

  return (
    <ShopContext.Provider value={{ shopInfo, refreshShopInfo }}>
      {children}
    </ShopContext.Provider>
  );
};
