import createEntitySlice from "../utilities/createEntitySlice";

export const {
    slice: {
        actions,
        reducer
    },
    selector,
} = createEntitySlice(
    "internal_accounts",
    "/settings/internal_accounts",
    (state) => state.internalAccounts,
);
export default reducer;