import React from "react";
import FlowForm from "./FlowForm";
import { parse } from "../../../common/utilities/queryString";
import {
  Flow__PartyTypeEnum,
  FlowConfiguration__FieldModeEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

function NewFlowView() {
  const queryParams = parse(window.location.search);

  const initialValues = {
    name: "",
    partyType: queryParams.partyType as Flow__PartyTypeEnum,
    showEntityPage: [true],
    kycEmailField: FlowConfiguration__FieldModeEnum.Required,
    phoneField: FlowConfiguration__FieldModeEnum.Required,
    kybWebsiteField: FlowConfiguration__FieldModeEnum.Required,
    showTaxIdPage: [true],
    showBankAccountsPage: [true],
    showKybBeneficialOwnersPage: [true],
    kybBeneficialOwnerEmailField: FlowConfiguration__FieldModeEnum.Required,
    kybBeneficialOwnerPhoneField: FlowConfiguration__FieldModeEnum.Required,
    runEntityChecks: [true],
    runBankAccountChecks: [true],
    enableOngoingWatchlistMonitoring: [true],
    vendorChecksInput: {
      sanction: [true],
      politicallyExposedPerson: [true],
      adverseMedia: [true],
      deviceAndBehavior: [true],
      phone: [true],
      email: [true],
      taxIdVerification: [true],
      bankRisk: [true],
      kybIdentity: [true],
    },
    beneficialOwnersVendorChecksInput: {
      sanction: [true],
      politicallyExposedPerson: [true],
      adverseMedia: [true],
      phone: [true],
      email: [true],
      taxIdVerification: [true],
    },
  };

  return (
    <PageHeader hideBreadCrumbs title="Create Flow">
      <FlowForm initialValues={initialValues} />
    </PageHeader>
  );
}

export default NewFlowView;
