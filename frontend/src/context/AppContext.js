import { createContext, useContext } from 'react';

export const AppContext = createContext({
  materialId: null,
  setMaterialId: () => {},
  userId: 'anonymous',
  weakTopics: [],
  setWeakTopics: () => {}
});

export const useApp = () => useContext(AppContext);
