import React from "react";
import { GraphQLError } from "graphql/error/GraphQLError";
import { FieldNode } from "graphql";
import {
  ApolloClient,
  ApolloLink,
  ApolloProvider,
  InMemoryCache,
  Operation,
  from,
} from "@apollo/client";
import { generatePersistedQueryIdsFromManifest } from "@apollo/persisted-query-lists";
import { createPersistedQueryLink } from "@apollo/client/link/persisted-queries";
import * as Sentry from "@sentry/browser";
import { onError } from "@apollo/client/link/error";
import { datadogRum } from "@datadog/browser-rum";
import { createUploadLink } from "apollo-upload-client";
import { ADMIN_OPERATIONS } from "~/generated/dashboard/types/adminGraphql";
import { getCSRFToken } from "../../common/utilities/requestApi";
import { useDispatchContext } from "../MessageProvider";
import AdminOperationStoreClient from "../../generated/admin/persisted_queries/OperationStoreClient";
import OperationStoreClient from "../../generated/dashboard/persisted_queries/OperationStoreClient";
import { usePersistedQueries } from "~/common/utilities/usePersistedQueries";

enum ExtensionErrorCode {
  Expected = "Expected",
}

const UNEXPECTED_ERROR_MSG =
  "Sorry an unexpected error occurred. If the error persists, please contact your account manager.";

// Check if the operation should be routed to the admin endpoint.
function isAdminOperation(operation: Operation) {
  try {
    const { definitions } = operation.query;

    if (definitions.length === 0) {
      return false;
    }

    const definition = definitions[0];

    if (definition.kind !== "OperationDefinition") {
      return false;
    }

    const fieldNodes: Array<FieldNode> =
      definition.selectionSet.selections.filter(
        (selection) => selection.kind === "Field",
      ) as Array<FieldNode>;

    const operations = fieldNodes.map((field) => field.name.value);

    return operations.every((op) => ADMIN_OPERATIONS.has(op));
  } catch {
    // Out of abundance of caution, if any of this fails we should route to the standard graphql endpoint.
    return false;
  }
}

function ApolloCustomProvider({ children }: { children: React.ReactNode }) {
  const { dispatchError } = useDispatchContext();
  const enablePersistedGql = usePersistedQueries();

  const errorLink = onError(({ networkError, graphQLErrors, operation }) => {
    if (graphQLErrors) {
      if (
        Array.isArray(graphQLErrors) &&
        (graphQLErrors as GraphQLError[])?.some(
          (error) => error.extensions?.code === ExtensionErrorCode.Expected,
        )
      ) {
        const errorMessage = (graphQLErrors as GraphQLError[])
          .filter(
            (error) => error.extensions?.code === ExtensionErrorCode.Expected,
          )
          .map((error) => error.message)
          .join(", ");
        dispatchError(errorMessage);
      } else {
        const errorMessages = JSON.stringify(graphQLErrors);
        Sentry.captureEvent({
          message: "Unexpected GraphQL error",
          level: "error",
          extra: {
            error_messages: errorMessages,
            gql_operation_name: operation.operationName,
          },
        });
        dispatchError(UNEXPECTED_ERROR_MSG);
      }
    } else if (networkError) {
      // Capture as event in Sentry. Unexpected errors are sent from backend for sentry,
      // 5xx gateway errors are monitored through Datadog.
      // "TypeError: Failed to fetch" errors are also thrown and noisy when navigating away during an inflight req
      Sentry.captureEvent({
        message: networkError.message,
        level: "info",
        extra: {
          stack: networkError.stack,
          gql_operation_name: operation.operationName,
        },
      });
      // [PAINT-1620] [gfu] Debugging is failed to fetch happening before or after ALB throwing 460?
      datadogRum.addError(networkError, {
        gqlOperation: operation.operationName,
        networkError,
      });
      dispatchError(UNEXPECTED_ERROR_MSG);
    }
  });

  const httpLink = createUploadLink({
    uri: "/graphql",
    credentials: "same-origin",
    headers: {
      "X-CSRF-Token": getCSRFToken() || "",
    },
  });

  const adminHttpLink = createUploadLink({
    uri: "/admin/graphql",
    credentials: "same-origin",
    headers: {
      "X-CSRF-Token": getCSRFToken() || "",
    },
  });

  let links = [
    errorLink,
    ApolloLink.split(isAdminOperation, adminHttpLink, httpLink),
  ];

  if (enablePersistedGql) {
    const persistedQueryLink = createPersistedQueryLink(
      generatePersistedQueryIdsFromManifest({
        loadManifest: () =>
          import("../../generated/dashboard/persisted_queries/manifest.json"),
      }),
    );

    const adminPersistedQueryLink = createPersistedQueryLink(
      generatePersistedQueryIdsFromManifest({
        loadManifest: () =>
          import("../../generated/admin/persisted_queries/manifest.json"),
      }),
    );

    // Order of the links matters
    links = [
      ApolloLink.split(
        isAdminOperation,
        adminPersistedQueryLink,
        persistedQueryLink,
      ),
      ApolloLink.split(
        isAdminOperation,
        AdminOperationStoreClient.apolloLink,
        OperationStoreClient.apolloLink,
      ),
      ...links,
    ];
  }

  const client = new ApolloClient({
    link: from(links),
    cache: new InMemoryCache({
      // This should most likely be automated in the future
      // https://www.apollographql.com/docs/react/data/fragments/#defining-possibletypes-automatically
      possibleTypes: {
        DecisionableInterface: [
          "PaymentOrder",
          "IncomingPaymentDetail",
          "UserOnboarding",
        ],
      },
      typePolicies: {
        PaymentOrder: {
          fields: {
            reviewers: {
              merge(existing, incoming: unknown) {
                // Equivalent to what happens if there is no custom merge function.
                return incoming;
              },
            },
          },
        },
        // Abilities do not have ID attribute
        Abilities: {
          merge: true,
        },
        Query: {
          fields: {
            resourceMetadataKeys: {
              merge: true,
            },
            // https://www.apollographql.com/docs/react/caching/advanced-topics/#cache-redirects
            // TODO(stephane-mt): This should be done for all our types in a generic way
            // (i.e. iterate over resource.rb and generate this code)
            counterparty: {
              read(_, { args, toReference }) {
                return toReference({
                  __typename: "Counterparty",
                  id: args?.id as string,
                });
              },
            },
            reconciliationRule: {
              read(_, { args, toReference }) {
                return toReference({
                  __typename: "ReconciliationRule",
                  id: args?.id as string,
                });
              },
            },
            connection: {
              read(_, { args, toReference }) {
                return toReference({
                  __typename: "ConnectionType",
                  id: args?.id as string,
                });
              },
            },
          },
        },
        DisplayColumn: {
          keyFields: ["id", "label", "type", "resource"],
        },
      },
    }),
  });

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

export default ApolloCustomProvider;
