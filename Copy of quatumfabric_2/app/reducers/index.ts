import { combineReducers } from "redux";
import { reducer as form } from "redux-form";

import paymentOrders from "../slices/paymentOrders";
import internalAccounts from "../slices/internalAccounts";
import counterparties from "../slices/counterparties";
import ledgerEntities from "./ledgerEntities";
import ledgerRecords from "./ledgerRecords";

const rootReducer = combineReducers({
  paymentOrders,
  internalAccounts,
  counterparties,
  ledgerEntities,
  ledgerRecords,

  form,
});

export default rootReducer;

export type RootState = ReturnType<typeof rootReducer>;
