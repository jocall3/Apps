import React from "react";
import { PageHeader } from "~/common/ui-components";
import { PageHeaderProps } from "~/common/ui-components/PageHeader/PageHeader";
import { useDispatchContext } from "~/app/MessageProvider";
import {
  useOperationsUpdateVirtualAccountSettingMutation,
  useOperationsVirtualAccountSettingViewQuery,
} from "~/generated/dashboard/graphqlSchema";
import { VirtualAccountSettingFormValues } from "./form/FormValues";
import VirtualAccountSettingForm from "./form/VirtualAccountSettingForm";
import { formatVirtualAccountSettingFormValuesForMutation } from "./form/utilities";

interface EditVirtualAccountSettingProps {
  match: {
    params: {
      id: string;
    };
  };
}

export default function EditVirtualAccountSetting({
  match: {
    params: { id },
  },
}: EditVirtualAccountSettingProps) {
  const { dispatchError } = useDispatchContext();
  const [updateVirtualAccountSetting] =
    useOperationsUpdateVirtualAccountSettingMutation();
  const { data, loading } = useOperationsVirtualAccountSettingViewQuery({
    variables: {
      id,
    },
  });

  const virtualAccountSetting = data?.virtualAccountSetting;

  const handleSubmit = async (
    values: VirtualAccountSettingFormValues,
  ): Promise<void> => {
    try {
      const { allocationType, ...sanitizedValues } =
        formatVirtualAccountSettingFormValuesForMutation(values);
      const response = await updateVirtualAccountSetting({
        variables: {
          input: {
            ...sanitizedValues,
            id,
          },
        },
      });
      const { errors = [] } =
        response.data?.operationsUpdateVirtualAccountSetting || {};
      if (errors.length) {
        dispatchError(errors.toString());
      } else {
        window.location.href = `/operations/virtual_account_settings/${id}`;
      }
    } catch (error: unknown) {
      dispatchError(
        error instanceof Error
          ? error.message
          : "Sorry, could not update Virtual Account Setting.",
      );
    }
  };

  let content: React.ReactElement | null = null;
  let pageHeaderProps: PageHeaderProps = {
    title: "Edit Virtual Account Setting",
    loading,
  };

  if (!loading && virtualAccountSetting) {
    pageHeaderProps = {
      title: `Edit Virtual Account Setting`,
      crumbs: [
        {
          name: "Operations",
          path: "/operations",
        },
        {
          name: "Internal Accounts",
          path: "/operations/internal_accounts",
        },
        {
          name: virtualAccountSetting.internalAccount.bestName,
          path: `/operations/internal_accounts/${virtualAccountSetting.internalAccount.id}`,
        },
        {
          name: virtualAccountSetting.id,
          path: `/operations/virtual_account_settings/${id}`,
        },
        {
          name: "Edit",
        },
      ],
    };

    const initialValues: VirtualAccountSettingFormValues = {
      allocationType: virtualAccountSetting.allocationType,
      allocationIdentifier: virtualAccountSetting.allocationIdentifier || "",
      allocationLength:
        virtualAccountSetting.allocationLength?.toString() || "",
      allocationRangeStart: virtualAccountSetting.allocationRangeStart || "",
      allocationRangeEnd: virtualAccountSetting.allocationRangeEnd || "",
    };

    content = (
      <VirtualAccountSettingForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        internalAccount={virtualAccountSetting.internalAccount}
        isEdit
      />
    );
  }

  return <PageHeader {...pageHeaderProps}>{content}</PageHeader>;
}
