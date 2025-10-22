/* eslint-disable no-param-reassign */
import pickBy from "lodash/pickBy";
import {
    createEntityAdapter,
    createAsyncThunk,
    createSlice,
    createSelector,
} from "@reduxjs/toolkit";

import {
    fetchAPI
} from "../../common/utilities/requestApi";
import {
    stringify
} from "../../common/utilities/queryString";

const hasPrevPage = (linkHeader) => linkHeader.includes('rel="prev"');
const hasNextPage = (linkHeader) => linkHeader.includes('rel="next"');

export default function createEntitySlice(
    name,
    resourcePath,
    stateSelector = (state) => state[name],
) {
    const adapter = createEntityAdapter();
    const simpleSelectors = adapter.getSelectors(stateSelector);

    const queryStringSelector = createSelector(
        (state) => stateSelector(state).query,
        (query) => stringify(pickBy(query), "brackets"),
    );

    const fullQueryStringSelector = createSelector(
        (state) => stateSelector(state).query,
        (state) => stateSelector(state).pagination,
        (query, pagination) =>
        stringify({
                ...pickBy(query),
                ...{
                    page: pagination.page,
                    per_page: pagination.perPage
                },
            },
            "brackets",
        ),
    );

    const selector = createSelector(
        (state) => stateSelector(state).loading,
        (state) => stateSelector(state).pagination,
        simpleSelectors.selectAll,
        (state) => stateSelector(state).query,
        queryStringSelector,
        (loading, pagination, data, query, queryString) => ({
            loading,
            pagination,
            data,
            query,
            queryString,
        }),
    );

    const show = createAsyncThunk(`${name}/show`, async (entityId) => {
        const response = await fetchAPI(`${resourcePath}/${entityId}/load`);
        return response.json();
    });

    const defaultSearchArgs = {
        replaceState: true,
    };

    const search = createAsyncThunk(
        `${name}/search`,
        async (args = {}, {
            getState,
            requestId
        }) => {
            const state = getState();
            const {
                loading,
                currentRequestId
            } = stateSelector(state);
            const queryString = `?${fullQueryStringSelector(state)}`;

            const options = { ...defaultSearchArgs,
                ...args
            };

            if (!loading || requestId !== currentRequestId) {
                return null;
            }

            if (options.replaceState) {
                window.history.replaceState(null, null, queryString);
            }

            const response = await fetchAPI(`${resourcePath}/search${queryString}`);
            return {
                body: await response.json(),
                pagination: {
                    page: parseInt(response.headers.get("X-Page"), 10),
                    perPage: parseInt(response.headers.get("X-Per-Page"), 10),
                    total: parseInt(response.headers.get("X-Total-Count"), 10),
                    pageLowerBound: parseInt(
                        response.headers.get("X-Page-Lower-Bound"),
                        10,
                    ),
                    pageUpperBound: parseInt(
                        response.headers.get("X-Page-Upper-Bound"),
                        10,
                    ),
                    hasPrevPage: hasPrevPage(response.headers.get("Link")),
                    hasNextPage: hasNextPage(response.headers.get("Link")),
                },
            };
        },
    );

    const save = createAsyncThunk(
        `${name}/save`,
        async ({
            entityId,
            data
        }, {
            getState,
            requestId
        }) => {
            const state = getState();
            const {
                loading,
                currentRequestId
            } = stateSelector(state);

            if (!loading || requestId !== currentRequestId) {
                return null;
            }

            const body = JSON.stringify(data);
            const response = await fetchAPI(
                `${resourcePath}/${entityId}`,
                "PATCH",
                body,
                "application/json",
            );
            return response.json();
        },
    );

    const initialState = {
        query: {},
        pagination: {
            total: 0,
            page: 1,
            perPage: 25,
        },
        loading: false,
        currentRequestId: null,
    };

    const slice = createSlice({
        name,
        initialState: adapter.getInitialState(initialState),
        reducers: {
            setOne: (state, action) => {
                const {
                    payload
                } = action;
                state.entities[payload.id] = payload;
            },
            setAll: adapter.setAll,
            updateOne: adapter.updateOne,
            updateQuery: (state, action) => {
                state.query = { ...state.query,
                    ...action.payload
                };
            },
            updatePagination: (state, action) => {
                state.pagination = { ...state.pagination,
                    ...action.payload
                };
            },
        },
        extraReducers: {
            [save.pending]: (state, action) => {
                if (!state.loading) {
                    state.loading = true;
                    state.currentRequestId = action.meta.requestId;
                }
            },
            [save.fulfilled]: (state, action) => {
                if (state.loading && state.currentRequestId === action.meta.requestId) {
                    const {
                        entityId
                    } = action.meta.arg;

                    state.loading = false;
                    state.currentRequestId = null;
                    state.entities[entityId] = action.payload;
                }
            },
            [save.rejected]: (state, action) => {
                if (state.loading && state.currentRequestId === action.meta.requestId) {
                    state.loading = false;
                    state.currentRequestId = null;
                }
            },
            [search.pending]: (state, action) => {
                if (!state.loading) {
                    state.loading = true;
                    state.currentRequestId = action.meta.requestId;
                }
            },
            [search.fulfilled]: (state, action) => {
                if (state.loading && state.currentRequestId === action.meta.requestId) {
                    adapter.setAll(state, action.payload.body);

                    state.loading = false;
                    state.currentRequestId = null;
                    state.pagination = action.payload.pagination;
                }
            },
            [search.rejected]: (state, action) => {
                if (state.loading && state.currentRequestId === action.meta.requestId) {
                    state.loading = false;
                    state.currentRequestId = null;
                }
            },
        },
    });

    slice.actions.search = search;
    slice.actions.show = show;
    slice.actions.save = save;

    return {
        slice,
        adapter,
        selector,
    };
}