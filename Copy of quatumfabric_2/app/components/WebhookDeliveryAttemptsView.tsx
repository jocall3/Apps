import React from "react";
import reduce from "lodash/reduce";
import ReactJson from "react-json-view";
import {
  TimeFormatEnum,
  TimeUnitEnum,
  useScheduleWebhookEventMutation,
  useWebhookDeliveryAttemptsViewQuery,
} from "../../generated/dashboard/graphqlSchema";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import EntityTableView, { INITIAL_PAGINATION } from "./EntityTableView";
import { dateSearchMapper } from "./search/DateSearch";
import { Clickable, DateTime } from "../../common/ui-components";
import { ExportDataParams } from "./ExportDataButton";
import {
  getWebhookDeliveryAttemptSearchComponents,
  WebhookDeliveryAttemptQueryFilter,
} from "../../common/search_components/webhookDeliveryAttemptSearchComponents";
import { WEBHOOK_DELIVERY_ATTEMPT } from "../../generated/dashboard/types/resources";
import { useDispatchContext } from "../MessageProvider";
import ArchivedRecordsBanner from "./exporting/ArchivedRecordsBanner";

interface WebhookDeliveryAttemptsViewProps {
  queryArgs: {
    webhookEndpointId?: string;
    eventId?: string;
  };
}

function WebhookDeliveryAttemptsView({
  queryArgs,
}: WebhookDeliveryAttemptsViewProps) {
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const { loading, data, error, refetch } = useWebhookDeliveryAttemptsViewQuery(
    {
      notifyOnNetworkStatusChange: true,
      variables: {
        first: INITIAL_PAGINATION.perPage,
        webhookEndpointId: queryArgs.webhookEndpointId,
        eventId: queryArgs.eventId,
      },
    },
  );
  const [scheduleWebhookEvent] = useScheduleWebhookEventMutation();

  const deliveryAttempts =
    loading || !data || error
      ? []
      : data.webhookDeliveryAttempts.edges.map(({ node }) => {
          const headers = (
            <ReactJson
              src={JSON.parse(node.headers) as Record<string, unknown>}
              name={null}
              displayObjectSize={false}
              displayDataTypes={false}
            />
          );
          const body = (
            <ReactJson
              src={
                node.body
                  ? (JSON.parse(node.body) as Record<string, unknown>)
                  : {}
              }
              name={null}
              displayObjectSize={false}
              displayDataTypes={false}
            />
          );
          const resendButton = (
            <Clickable
              id="resend_button_test_id"
              onClick={() => {
                if (!node.objectId) {
                  return;
                }
                void scheduleWebhookEvent({
                  variables: {
                    input: {
                      input: {
                        eventId: node.objectId,
                        webhookId: node.webhookEndpointId,
                      },
                    },
                  },
                }).then((res) => {
                  if (
                    (res.data?.scheduleWebhookEvent?.errors?.length ?? 0) > 0
                  ) {
                    dispatchError(
                      `Error resending webhook: ${
                        res.data?.scheduleWebhookEvent?.errors?.join(", ") ?? ""
                      }`,
                    );
                  } else {
                    dispatchSuccess(
                      `Webhook sent: ${
                        res.data?.scheduleWebhookEvent?.webhookEvent
                          ?.webhookEndpointId ?? ""
                      }`,
                    );
                  }
                });
              }}
            >
              <span className="ml-2 text-green-500 hover:text-green-600">
                Resend
              </span>
            </Clickable>
          );
          const dataObj = [
            { key: "Resend", value: resendButton },
            { key: "Delivery URL", value: node.webhookUrl },
            { key: "Headers", value: headers },
            { key: "Body", value: body },
          ];

          return {
            ...node,
            data: dataObj,
            createdAt: <DateTime timestamp={node.createdAt} />,
          };
        });

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: WebhookDeliveryAttemptQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;
    await refetch({
      createdAt: dateSearchMapper(query.created_at),
      ...cursorPaginationParams,
    });
  };
  const expandedData = reduce(
    deliveryAttempts,
    (acc, curr) => {
      acc[curr.id] = curr.data;
      return acc;
    },
    {},
  );

  const searchComponents = getWebhookDeliveryAttemptSearchComponents();

  const exportDataParams: ExportDataParams = {
    params: {
      webhook_endpoint_id: queryArgs.webhookEndpointId,
    },
  };

  return (
    <>
      {!loading && !!data?.relatedRecordsAreArchived && (
        <ArchivedRecordsBanner
          liveMode={!!data?.currentOrganization?.currentLiveMode}
          resourceType="WebhookDeliveryAttempt"
        />
      )}
      <EntityTableView
        data={deliveryAttempts}
        dataMapping={{
          objectId: "Object ID",
          topic: "Topic",
          eventName: "Event",
          status: "Status",
          createdAt: "Time",
        }}
        styleMapping={{
          objectId: "table-entry-wide",
        }}
        loading={loading}
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.webhookDeliveryAttempts?.pageInfo}
        defaultPerPage={25}
        expandedData={expandedData}
        enableActions
        disableQueryURLParams
        additionalSearchComponents={searchComponents.additionalComponents}
        resource={WEBHOOK_DELIVERY_ATTEMPT}
        enableExportData
        exportDataParams={exportDataParams}
        initialQuery={{
          created_at: {
            inTheLast: { unit: TimeUnitEnum.Weeks, amount: "1" },
            format: TimeFormatEnum.Duration,
          },
        }}
      />
    </>
  );
}

export default WebhookDeliveryAttemptsView;
