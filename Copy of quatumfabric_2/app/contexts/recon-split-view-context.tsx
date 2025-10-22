import React from "react";
import DataStore from "~/app/stores/reconciliation/split-view/data-store";
import UIStore from "../stores/reconciliation/split-view/ui-store";

export const stores = {
  ui: new UIStore(),
  data: new DataStore(),
};

const Context = React.createContext(stores);

export default function ReconSplitViewProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Context.Provider value={stores}>{children}</Context.Provider>;
}

export const useReconSplitViewStore = () => React.useContext(Context);
