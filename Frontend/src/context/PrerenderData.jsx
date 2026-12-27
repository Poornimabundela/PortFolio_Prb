import React, { createContext, useContext } from "react";

const PrerenderDataContext = createContext(null);

export function PrerenderDataProvider({ value, children }) {
  return (
    <PrerenderDataContext.Provider value={value}>
      {children}
    </PrerenderDataContext.Provider>
  );
}

export function usePrerenderData() {
  return useContext(PrerenderDataContext);
}
