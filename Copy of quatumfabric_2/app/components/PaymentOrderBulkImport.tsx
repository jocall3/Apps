import React from "react";
import { CellValueUnion } from "@flatfile/api/api";
import {
  useBulkCreatePaymentOrdersMutation,
  useBulkValidatePaymentOrdersMutation,
} from "../../generated/dashboard/graphqlSchema";
import { BulkResourceType } from "./FlatfileBulkUploadButton";
import BulkImportHeader from "./BulkImportHeader";
import InternalAccountIdsList from "./InternalAccountIdsList";
import { PageHeader } from "../../common/ui-components/PageHeader/PageHeader";
import {
  paymentOrderBlueprint,
  paymentOrderBlueprintFields,
} from "./bulk_imports/blueprints/paymentOrderBlueprint";

function PaymentOrderBulkImport(): JSX.Element {
  const [bulkCreatePaymentOrders] = useBulkCreatePaymentOrdersMutation();
  const [bulkValidatePaymentOrders] = useBulkValidatePaymentOrdersMutation();

  const submit = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
    flatfileSheetId: string,
    flatfileSpaceId: string,
  ) => {
    const { data } = await bulkCreatePaymentOrders({
      variables: {
        input: {
          paymentOrders: resultsData,
          flatfileSheetId,
          flatfileSpaceId,
        },
      },
    });
    const { bulkImportId } = data?.bulkCreatePaymentOrders ?? {};
    if (bulkImportId) {
      return { success: true, bulkImportId };
    }
    return { success: false, bulkImportId: "" };
  };

  const validate = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
  ) => {
    const response = await bulkValidatePaymentOrders({
      variables: {
        input: {
          paymentOrders: resultsData,
        },
      },
    });
    return response.data?.bulkValidatePaymentOrders?.recordErrors;
  };

  return (
    <PageHeader
      crumbs={[
        {
          name: "Payments",
          path: "/payment_orders",
        },
      ]}
      title="Bulk Imports"
    >
      <BulkImportHeader
        bulkImportType="Payment Order"
        validate={validate}
        submit={submit}
        expectedFields={paymentOrderBlueprintFields}
        blueprint={paymentOrderBlueprint}
        resource={BulkResourceType.PaymentOrders}
      />
      <InternalAccountIdsList />
    </PageHeader>
  );
}

export default PaymentOrderBulkImport;
