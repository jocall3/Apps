export const LOAD_LEDGER_ENTITIES = "LOAD_LEDGER_ENTITIES";
export const LEDGER_ENTITY_UPDATE = "LEDGER_ENTITY_UPDATE";

const initial = {
    byId: {},
    allIds: [],
};

export default function reducer(state = initial, action) {
    switch (action.type) {
        case LOAD_LEDGER_ENTITIES:
            return {
                ...action.data,
            };
        case LEDGER_ENTITY_UPDATE:
            return {
                ...state,
                byId: {
                    ...state.byId,
                    [action.id]: action.data,
                },
            };
        default:
            return state;
    }
}