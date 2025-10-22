import React from "react";
import { useParams } from "react-router";
import { Field, ErrorMessage } from "formik";
import { Layout } from "~/common/ui-components";
import MTContainer from "../../../common/ui-components/MTContainer/MTContainer";
import FormikInputField from "../../../common/formik/FormikInputField";
import Heading from "../../../common/ui-components/Heading/Heading";
import LogicalFormContainer from "../../components/logical_form/LogicalFormContainer";
import {
  LogicalFormKeyEnum,
  LogicalForm__ModelNameEnum,
} from "../../../generated/dashboard/graphqlSchema";
import ApproverFieldList, { ApprovalRuleFormType } from "./ApproverFieldList";
import ProposedChangeNotice from "../../components/ProposedChangeNotice";

interface NewRuleFormProps {
  match: {
    params: {
      rule_id: string;
    };
  };
}

type Params = {
  rule_id: string;
};

function NewRuleForm({
  match: {
    params: { rule_id: ruleId },
  },
}: NewRuleFormProps) {
  const validateName = (value: string): string | undefined => {
    if (!value) {
      return "Name is required";
    }

    return undefined;
  };

  const { rule_id: isEdit } = useParams<Params>();

  const urlParams = new URLSearchParams(window.location.search);
  const resourceType = urlParams.get("resourceType");

  let modelName: LogicalForm__ModelNameEnum;
  let ruleTitle = "";

  if (resourceType === "ExternalAccount") {
    modelName = LogicalForm__ModelNameEnum.ExternalAccount;
    ruleTitle = "External Account Rule";
  } else {
    modelName = LogicalForm__ModelNameEnum.PaymentOrder;
    ruleTitle = "Payment Rule";
  }

  const nameInput = (
    <div className="form-section max-w-xl">
      <Field
        label="Name"
        name="name"
        component={FormikInputField}
        placeholder="Name"
        validate={validateName}
      />
      <ErrorMessage name="name" component="div" className="error-message" />
    </div>
  );

  const approvers = (
    <div className="form-section">
      <Heading level="h3">Approval</Heading>
      <ApproverFieldList />
    </div>
  );

  return (
    <MTContainer>
      <div className="form-section">
        <div className="outer-container-headline mb-6">
          <Heading level="h1" size="xl">
            {isEdit ? "Edit " : "Create "}
            {ruleTitle}
          </Heading>
        </div>
        <Layout
          ratio="2/3"
          primaryContent={
            <LogicalFormContainer<ApprovalRuleFormType>
              logicalFormKey={LogicalFormKeyEnum.ApprovalRuleForm}
              modelName={modelName}
              entityId={ruleId}
              preLogicalCustomComponent={nameInput}
              postLogicalCustomComponent={approvers}
              additionalDefaultInitialValues={{
                name: "",
                approvers: [
                  { number_of_reviewers: "1", conditional_group_ids: [null] },
                ],
              }}
            />
          }
          secondaryContent={
            <div className="max-h -mt-6">
              <ProposedChangeNotice
                entityType="rule"
                action={ruleId ? "update" : "create"}
              />
            </div>
          }
        />
      </div>
    </MTContainer>
  );
}

export default NewRuleForm;
