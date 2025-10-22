import React, { useState } from "react";
import type { Dispatch } from "react";
import {
  formValueSelector,
  getFormSyncErrors,
  InjectedFormProps,
  reduxForm,
  resetSection,
  change,
} from "redux-form";
import { compose, AnyAction } from "redux";
import { connect } from "react-redux";
import CounterpartyTypeSelect, { CreationType } from "./CounterpartyTypeSelect";
import CounterpartyDetailsForm from "./InlineCounterpartyDetailsForm";
import InlineCounterpartyAccountForm from "./InlineCounterpartyAccountForm";
import InlineCounterpartyAddressForm from "./InlineCounterpartyAddressForm";
import { AccountCountryType } from "../../../components/CounterpartyAccountCountryOptions";
import { ButtonType } from "../../../../common/ui-components/Button/Button";
import { Document } from "../../DocumentUploadContainer";

interface CreateCounterpartyStepperProps {
  step: Step;
  setStepInternal: (step: Step) => void;
  setTitle: (title: string) => void;
  account: {
    party_name?: string;
    party_address?: string;
    new_account?: boolean;
  };
  address: unknown;
  creationType: CreationType | undefined;
  setCreationTypeInternal: (creationType: CreationType) => void;
  setCancelButton: (value?: string) => void;
  setCancelButtonType: (type: ButtonType) => void;
  setOnCancel: (func: (() => void) | null) => void;
  setConfirmButton: (value?: string) => void;
  setOnConfirm: (func: (() => void) | null) => void;
  setConfirmDisabled: (value: boolean) => void;
  handleModalClose: () => void;
  dispatch: Dispatch<AnyAction>;
  errors: unknown;
  onPendingDocumentChange: (docs: Record<string, Document>) => void;
}

export enum Step {
  SelectType = 0,
  CounterpartyDetails = 1,
  AccountDetails = 2,
  AddressDetails = 3,
}

type StepMeta = {
  title: string;
  cancelText?: string;
  confirmText?: string;
};

export const META_FOR_STEP_COUNTERPARTY: { [key: number]: StepMeta } = {
  [Step.SelectType]: {
    title: "Create New Counterparty",
  },
  [Step.CounterpartyDetails]: {
    title: "Create New Counterparty",
    cancelText: "Cancel",
    confirmText: "Create",
  },
  [Step.AccountDetails]: {
    title: "Add Account Details",
    cancelText: "Back",
    confirmText: "Add Bank Account",
  },
  [Step.AddressDetails]: {
    title: "Add Account Address",
    cancelText: "Back",
    confirmText: "Add Address",
  },
};

export const META_FOR_STEP_EXTERNAL_ACCOUNT: { [key: number]: StepMeta } = {
  [Step.AccountDetails]: {
    title: "Create New External Account",
    confirmText: "Create",
  },
  [Step.AddressDetails]: {
    title: "Add Account Address",
    cancelText: "Back",
    confirmText: "Add Address",
  },
};

function CreateCounterpartyStepper({
  dispatch,
  step,
  setStepInternal,
  setTitle,
  account,
  address,
  creationType,
  setCreationTypeInternal,
  setCancelButton,
  setCancelButtonType,
  setOnCancel,
  setConfirmButton,
  setOnConfirm,
  setConfirmDisabled,
  handleSubmit,
  handleModalClose,
  errors,
  onPendingDocumentChange,
}: InjectedFormProps<Record<string, unknown>> &
  CreateCounterpartyStepperProps) {
  // HACK: This is being done to force redux-form to run validations. This won't be needed once the form is converted
  // to formik, https://linear.app/moderntreasury/issue/PAINT-426/refactor-inline-counterparty-to-formik.
  const [remountKey, setRemountKey] = useState(0);
  const forceRemount = () => {
    setRemountKey(remountKey + 1);
  };

  function setStep(newStep: Step, newCreationType: CreationType | undefined) {
    if (newCreationType === CreationType.Counterparty) {
      const meta = META_FOR_STEP_COUNTERPARTY[newStep];
      setTitle(meta.title);
      setCancelButton(meta.cancelText);
      setConfirmButton(meta.confirmText);
    } else {
      const meta = META_FOR_STEP_EXTERNAL_ACCOUNT[newStep];
      setTitle(meta.title);
      setCancelButton(meta.cancelText);
      setConfirmButton(meta.confirmText);
    }
    setCancelButtonType("secondary");
    setStepInternal(newStep);
    // Confirm always defaults to disabled.
    setConfirmDisabled(true);

    // Set footer button operations.
    switch (newStep) {
      case Step.SelectType:
        setOnCancel(null);
        setOnConfirm(null);
        break;
      case Step.CounterpartyDetails:
        setOnCancel(() => handleModalClose);
        setOnConfirm(() => handleSubmit);
        break;
      case Step.AccountDetails:
        // If account is already set, then update the buttons to be more specific.
        if (
          !account?.new_account &&
          account?.party_name &&
          newCreationType === CreationType.Counterparty
        ) {
          setCancelButton("Delete");
          setCancelButtonType("destructive");
          setConfirmButton("Update Bank Account");
        } else {
          dispatch(change("counterparty", "account.new_account", true));
        }
        setOnCancel(() => () => {
          dispatch(resetSection("counterparty", "account"));
          setStep(Step.CounterpartyDetails, newCreationType);
        });
        if (newCreationType === CreationType.Counterparty) {
          setOnConfirm(() => () => {
            setStep(Step.CounterpartyDetails, newCreationType);
            dispatch(change("counterparty", "account.new_account", false));
          });
        } else {
          setOnConfirm(() => handleSubmit);
        }
        break;
      case Step.AddressDetails:
        // If address is already set, then update the buttons to be more specific.
        if (account?.party_address) {
          setCancelButton("Delete");
          setCancelButtonType("destructive");
          setConfirmButton("Update Address");
        }
        setOnCancel(() => () => {
          dispatch(resetSection("counterparty", "account.party_address"));
          setStep(Step.AccountDetails, newCreationType);
        });
        setOnConfirm(() => () => setStep(Step.AccountDetails, newCreationType));
        break;
      default:
      // Do nothing. This should never happen
    }
  }

  function setCreationType(newCreationType: CreationType) {
    setCreationTypeInternal(newCreationType);
    if (newCreationType === CreationType.Counterparty) {
      setStep(Step.CounterpartyDetails, newCreationType);
    } else if (newCreationType === CreationType.ExternalAccount) {
      setStep(Step.AccountDetails, newCreationType);
    }
  }

  let activeComponent: JSX.Element | null = null;

  switch (step) {
    case Step.SelectType:
      activeComponent = <CounterpartyTypeSelect setType={setCreationType} />;
      break;
    case Step.CounterpartyDetails:
      activeComponent = (
        <CounterpartyDetailsForm
          addAccount={() => setStep(Step.AccountDetails, creationType)}
          setConfirmDisabled={setConfirmDisabled}
          onPendingDocumentChange={onPendingDocumentChange}
        />
      );
      break;
    case Step.AccountDetails:
      activeComponent = (
        <InlineCounterpartyAccountForm
          key={remountKey}
          formName="counterparty"
          addAddress={() => setStep(Step.AddressDetails, creationType)}
          setConfirmDisabled={setConfirmDisabled}
          forceRemount={forceRemount}
        />
      );
      break;
    case Step.AddressDetails:
      activeComponent = (
        <InlineCounterpartyAddressForm
          fieldName="account"
          address={address}
          addressName="party_address"
          setConfirmDisabled={setConfirmDisabled}
          shouldValidate
          errors={errors}
        />
      );
      break;
    default:
    // Do nothing. This should never happen
  }

  return <div>{activeComponent}</div>;
}

const selector = formValueSelector("counterparty");
const mapStateToProps = (state) => ({
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument
  account: selector(state, "account"),
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument
  address: selector(state, "account.party_address"),
  initialValues: { account: { account_country_type: AccountCountryType.US } },
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  errors: getFormSyncErrors("counterparty")(state),
});

export default compose(
  connect(mapStateToProps),
  // HACK: any is needed to work around issues with reduxForm + redux type issues.
  // When we refactor to formik these types will be made proper.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  reduxForm<Record<string, unknown>, any>({ form: "counterparty" }),
)(CreateCounterpartyStepper);
