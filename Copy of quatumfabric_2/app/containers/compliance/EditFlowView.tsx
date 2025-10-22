import React from "react";
import FlowForm from "./FlowForm";
import NotFound from "../../../errors/components/NotFound";
import {
  useEditFlowViewQuery,
  VendorCheckEnum,
  BeneficialOwnersVendorCheckEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { LoadingLine } from "../../../common/ui-components";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

interface EditFlowViewProps {
  match: {
    params: {
      flowId: string;
    };
  };
}

function EditFlowView({
  match: {
    params: { flowId },
  },
}: EditFlowViewProps) {
  const { loading, data } = useEditFlowViewQuery({
    variables: { id: flowId },
  });
  const flowData = data?.flow;
  const initialValues = flowData && {
    id: flowData.id,
    name: flowData.name,
    partyType: flowData.partyType,
    showEntityPage: [flowData.currentFlowConfiguration.showEntityPage],
    kycEmailField: flowData.currentFlowConfiguration.kycEmailField,
    phoneField: flowData.currentFlowConfiguration.phoneField,
    kybWebsiteField: flowData.currentFlowConfiguration.kybWebsiteField,
    showTaxIdPage: [flowData.currentFlowConfiguration.showTaxIdPage],
    showBankAccountsPage: [
      flowData.currentFlowConfiguration.showBankAccountsPage,
    ],
    showKybBeneficialOwnersPage: [
      flowData.currentFlowConfiguration.showKybBeneficialOwnersPage,
    ],
    kybBeneficialOwnerEmailField:
      flowData.currentFlowConfiguration.kybBeneficialOwnerEmailField,
    kybBeneficialOwnerPhoneField:
      flowData.currentFlowConfiguration.kybBeneficialOwnerPhoneField,
    runEntityChecks: [flowData.currentFlowConfiguration.runEntityChecks],
    runBankAccountChecks: [
      flowData.currentFlowConfiguration.runBankAccountChecks,
    ],
    enableOngoingWatchlistMonitoring: [
      flowData.currentFlowConfiguration.enableOngoingWatchlistMonitoring,
    ],
    vendorChecksInput: {
      sanction: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.Sanction,
        ),
      ],
      politicallyExposedPerson: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.PoliticallyExposedPerson,
        ),
      ],
      adverseMedia: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.AdverseMedia,
        ),
      ],
      deviceAndBehavior: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.DeviceAndBehavior,
        ),
      ],
      phone: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.Phone,
        ),
      ],
      email: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.Email,
        ),
      ],
      taxIdVerification: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.TaxIdVerification,
        ),
      ],
      bankRisk: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.BankRisk,
        ),
      ],
      kybIdentity: [
        flowData.currentFlowConfiguration.vendorChecks.includes(
          VendorCheckEnum.KybIdentity,
        ),
      ],
    },
    beneficialOwnersVendorChecksInput: {
      phone: [
        flowData.currentFlowConfiguration.beneficialOwnersVendorChecks.includes(
          BeneficialOwnersVendorCheckEnum.Phone,
        ),
      ],
      email: [
        flowData.currentFlowConfiguration.beneficialOwnersVendorChecks.includes(
          BeneficialOwnersVendorCheckEnum.Email,
        ),
      ],
      taxIdVerification: [
        flowData.currentFlowConfiguration.beneficialOwnersVendorChecks.includes(
          BeneficialOwnersVendorCheckEnum.TaxIdVerification,
        ),
      ],
    },
  };

  return (
    <PageHeader hideBreadCrumbs title="Update">
      {loading && <LoadingLine />}
      {!loading && initialValues && <FlowForm initialValues={initialValues} />}
      {!loading && !initialValues && (
        <NotFound
          message="Unable to find the flow."
          ctaText="Reload"
          onCtaClick={() => window.location.reload()}
        />
      )}
    </PageHeader>
  );
}

export default EditFlowView;
