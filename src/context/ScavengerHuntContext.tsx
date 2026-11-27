import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { audioEngine } from '@/utils/audioEngine';

interface ScavengerHuntContextType {
  foundItems: string[];
  totalItems: number;
  isUnlocked: boolean;
  collectItem: (id: string, name: string) => void;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  latestFoundName: string | null;
}

const ScavengerHuntContext = createContext<ScavengerHuntContextType | undefined>(undefined);

export const ScavengerHuntProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [foundItems, setFoundItems] = useState<string[]>([]);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [latestFoundName, setLatestFoundName] = useState<string | null>(null);

  const totalItems = WEDDING_DATA.scavengerHunt.items.length;
  const isUnlocked = foundItems.length >= totalItems;

  useEffect(() => {
    // Load persisted found items from local storage
    try {
      const saved = localStorage.getItem("vr_scavenger_found");
      if (saved) {
        setFoundItems(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  const collectItem = (id: string, name: string) => {
    if (foundItems.includes(id)) return;

    audioEngine.playDiyaChime();
    const updated = [...foundItems, id];
    setFoundItems(updated);
    setLatestFoundName(name);

    try {
      localStorage.setItem("vr_scavenger_found", JSON.stringify(updated));
    } catch {
      // ignore
    }

    // Trigger subtle confetti burst
    confetti({
      particleCount: 25,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
    });

    if (updated.length >= totalItems) {
      setTimeout(() => {
        setShowModal(true);
        audioEngine.playCelebrationChime();
        confetti({
          particleCount: 100,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64', '#5C7457'],
        });
      }, 600);
    }
  };

  return (
    <ScavengerHuntContext.Provider
      value={{
        foundItems,
        totalItems,
        isUnlocked,
        collectItem,
        showModal,
        setShowModal,
        latestFoundName,
      }}
    >
      {children}
    </ScavengerHuntContext.Provider>
  );
};

export const useScavengerHunt = () => {
  const context = useContext(ScavengerHuntContext);
  if (!context) {
    // Safe graceful fallback so components never crash even if provider is absent
    return {
      foundItems: [],
      totalItems: 5,
      isUnlocked: false,
      collectItem: () => {},
      showModal: false,
      setShowModal: () => {},
      latestFoundName: null,
    };
  }
  return context;
};
