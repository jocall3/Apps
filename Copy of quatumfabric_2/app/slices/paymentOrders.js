import createEntitySlice from "../utilities/createEntitySlice";

export const {
    slice: {
        actions,
        reducer
    },
    selector,
} = createEntitySlice(
    "payment_orders",
    "/payment_orders",
    (state) => state.paymentOrders,
);
export default reducer;