import {
    ENTITIES_LOAD,
    QUERY_UPDATE,
    BEGIN_LOAD,
    FINISH_LOAD,
    ENTITY_UPDATE,
} from "../actions";

const initial = {
    byId: {},
    allIds: [],
    query: {
        page: 1,
    },
    pageCount: 1,
    totalCount: 0,
    perPage: 0,
    initialLoad: true,
};

export function createBaseReducer(entityName) {
    return function baseReducer(state = initial, action) {
        switch (action.type) {
            case ENTITIES_LOAD:
                if (entityName === action.entity) {
                    return {
                        ...state,
                        byId: {
                            ...action.payload.byId,
                        },
                        allIds: [...action.payload.allIds],
                        totalCount: action.payload.totalCount,
                        pageCount: action.payload.pageCount,
                        perPage: action.payload.perPage,
                        initialLoad: false,
                    };
                }

                return state;
            case BEGIN_LOAD:
                if (entityName === action.entity) {
                    return {
                        ...state,
                        loading: true,
                    };
                }

                return state;
            case FINISH_LOAD:
                if (entityName === action.entity) {
                    return {
                        ...state,
                        loading: false,
                    };
                }

                return state;
            case QUERY_UPDATE:
                if (entityName === action.entity) {
                    return {
                        ...state,
                        query: { ...state.query,
                            ...action.queryUpdates
                        },
                    };
                }

                return state;
            case ENTITY_UPDATE:
                if (entityName === action.entity) {
                    return {
                        ...state,
                        byId: {
                            ...state.byId,
                            [action.id]: {
                                ...state.byId[action.id],
                                ...action.payload,
                            },
                        },
                    };
                }

                return state;
            default:
                return state;
        }
    };
}