import createEntitySlice from "../utilities/createEntitySlice";

export const {
    slice: {
        actions,
        reducer
    },
    selector,
} = createEntitySlice("counterparties", "/counterparties");
export default reducer;