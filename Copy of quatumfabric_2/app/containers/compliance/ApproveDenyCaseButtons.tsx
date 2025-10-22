import React, { useState } from "react";
import { camelCase, snakeCase } from "lodash";
import moment from "moment-timezone";
import {
  ReviewActionEnum,
  useReviewCaseMutation,
  useCreateBlockAllowEntityMutation,
  BlockAllowEntityTypesEnum,
  BlockAllowEntityActionsEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { BLOCK_LIST_ENTITY_OPTIONS } from "../../../common/search_components/blockAllowEntitiesSearchComponents";
import {
  Button,
  ConfirmModal,
  HorizontalRule,
  Checkbox,
  Textarea,
  FieldGroup,
  Label,
  DatePicker as ModernDatePicker,
} from "../../../common/ui-components";
import { BLOCKLIST_FORMATTED_TYPES } from "./BlockAllowEntitiesHome";
import { useDispatchContext } from "../../MessageProvider";

interface ApproveDenyCaseButtonsProps {
  caseId: string;
  canReviewCase?: boolean;
  deviceId?: string;
  email?: string | null;
  phone?: string;
  ip?: string;
  userId?: string | null;
  taxId?: string;
  bankAccount?: string;
  showCheckboxes?: boolean;
}

interface CheckboxState {
  userId: boolean;
  deviceId: boolean;
  email: boolean;
  phone: boolean;
  ip: boolean;
  taxId: boolean;
  bankAccount: boolean;
}

function ApproveDenyCaseButtons({
  caseId,
  canReviewCase,
  deviceId,
  email,
  phone,
  ip,
  userId,
  taxId,
  bankAccount,
  showCheckboxes,
}: ApproveDenyCaseButtonsProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [expirationDate, setExpirationDate] = useState(moment().toISOString());
  const [comment, setComment] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [reviewCase] = useReviewCaseMutation({ refetchQueries: ["CaseView"] });
  const [createBlockAllowEntity] = useCreateBlockAllowEntityMutation();

  const [reviewAction, setReviewAction] = useState(ReviewActionEnum.Approve);

  const INTIAL_CHECKBOX_STATE: CheckboxState = {
    userId: false,
    deviceId: false,
    email: false,
    phone: false,
    ip: false,
    taxId: false,
    bankAccount: false,
  };

  interface BlockAllowEntityMapping {
    userId: BlockAllowEntityTypesEnum;
    deviceId: BlockAllowEntityTypesEnum;
    email: BlockAllowEntityTypesEnum;
    phone: BlockAllowEntityTypesEnum;
    ip: BlockAllowEntityTypesEnum;
    taxId: BlockAllowEntityTypesEnum;
    bankAccount: BlockAllowEntityTypesEnum;
  }

  interface Hash {
    [entity: string]: string | undefined | null;
  }

  const BLOCK_ALLOW_ENTITY_MAPPING: BlockAllowEntityMapping = {
    userId: BlockAllowEntityTypesEnum.UserId,
    deviceId: BlockAllowEntityTypesEnum.DeviceId,
    email: BlockAllowEntityTypesEnum.Email,
    phone: BlockAllowEntityTypesEnum.Phone,
    ip: BlockAllowEntityTypesEnum.Ip,
    taxId: BlockAllowEntityTypesEnum.TaxId,
    bankAccount: BlockAllowEntityTypesEnum.BankAccount,
  };

  const BLOCK_ALLOW_ENTITY_VALUE_MAPPING: Hash = {
    userId,
    deviceId,
    email,
    phone,
    ip,
    taxId,
    bankAccount,
  };

  const [checkBoxes, setCheckBoxes] = useState(INTIAL_CHECKBOX_STATE);
  const hasCheckboxes =
    showCheckboxes &&
    (deviceId || email || phone || ip || userId || taxId || bankAccount);
  const checkboxDivs: JSX.Element[] = [];

  const onDateChanged = (value: string | null) => {
    if (value) setExpirationDate(value);
  };

  BLOCK_LIST_ENTITY_OPTIONS.forEach((blocklist) => {
    const blocklistValue = camelCase(blocklist.value as string);
    const value = BLOCK_ALLOW_ENTITY_VALUE_MAPPING[blocklistValue] || null;

    if (value !== null) {
      const currentDiv = (
        <div>
          <FieldGroup direction="left-to-right">
            <Checkbox
              id={blocklistValue}
              name={blocklistValue}
              checked={
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                checkBoxes[blocklistValue] || false
              }
              onChange={() => {
                const newHash = { ...checkBoxes };
                newHash[blocklistValue] = !checkBoxes[blocklistValue];
                setCheckBoxes(newHash);
              }}
            />
            <Label id="override-decision-checkbox">
              {BLOCKLIST_FORMATTED_TYPES[snakeCase(blocklistValue)]}
              {": "}
              {value}
            </Label>
          </FieldGroup>
        </div>
      );

      checkboxDivs.push(currentDiv);
    }
  });

  const submitBlockAllowEntity = async (
    entityType: BlockAllowEntityTypesEnum,
    entityValue: string,
  ) => {
    const date = new Date(expirationDate);
    const action =
      reviewAction === "deny"
        ? BlockAllowEntityActionsEnum.Block
        : BlockAllowEntityActionsEnum.Allow;
    await createBlockAllowEntity({
      variables: {
        input: {
          input: {
            action,
            entityType,
            value: entityValue,
            expiry: date.toISOString(),
          },
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.createBlockAllowEntity?.errors) {
          dispatchError(response?.createBlockAllowEntity.errors);
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  const submitAllBlockAllowEntities = async () => {
    const promises = BLOCK_LIST_ENTITY_OPTIONS.map(async (checkbox) => {
      const key = camelCase(checkbox.value);
      const value = checkBoxes[key] as boolean;

      if (value && BLOCK_ALLOW_ENTITY_VALUE_MAPPING[key]) {
        const blockAllowListValue = BLOCK_ALLOW_ENTITY_VALUE_MAPPING[key] || "";

        if (blockAllowListValue === "") dispatchError("An error occurred");

        const submit = await submitBlockAllowEntity(
          BLOCK_ALLOW_ENTITY_MAPPING[key] as BlockAllowEntityTypesEnum,
          blockAllowListValue,
        );
        return submit;
      }

      return null;
    });

    await Promise.all(promises);
  };

  const reviewCaseFunc = async (review: ReviewActionEnum) => {
    const reviewCaseInput = {
      id: caseId,
      reviewAction: review,
      comment,
    };

    setIsSubmitting(true);

    try {
      const response = await reviewCase({
        variables: {
          input: {
            input: reviewCaseInput,
          },
        },
      });
      if (response?.data?.reviewCase?.errors) {
        dispatchError("Sorry, but something went wrong.");
      } else {
        await submitAllBlockAllowEntities();
        dispatchSuccess(
          `The case was successfully ${
            review === "approve" ? "approved" : "denied"
          }.`,
        );
      }
    } catch (error) {
      dispatchError("Sorry, but something went wrong.");
    } finally {
      setIsSubmitting(false);
      setIsConfirmOpen(false);
    }
  };

  return (
    <div>
      {canReviewCase && (
        <div className="flex flex-row-reverse">
          <div className="ml-2">
            <Button
              onClick={() => {
                setIsConfirmOpen(true);
                setReviewAction(ReviewActionEnum.Approve);
              }}
              buttonType="primary"
              fullWidth={false}
            >
              Approve
            </Button>
          </div>
          <div className="mr-2">
            <Button
              onClick={() => {
                setIsConfirmOpen(true);
                setReviewAction(ReviewActionEnum.Deny);
              }}
              buttonType="secondary"
              fullWidth={false}
            >
              Deny
            </Button>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        setIsOpen={setIsConfirmOpen}
        cancelDisabled={isSubmitting}
        confirmDisabled={isSubmitting}
        title={
          reviewAction === ReviewActionEnum.Approve
            ? "Confirm Approval"
            : "Confirm Denial"
        }
        onConfirm={() => {
          reviewCaseFunc(reviewAction).catch(() => {});
        }}
        confirmText={
          reviewAction === ReviewActionEnum.Approve ? "Approve" : "Deny"
        }
      >
        <div>
          This action cannot be reversed.
          <div className="mt-4">
            <Textarea
              name="comment"
              placeholder="Add a comment (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={10}
            />
          </div>
          {hasCheckboxes && (
            <div>
              <div className="grid-cols-2">
                <Label
                  className="my-2 text-base"
                  helpText={`Check to add to the ${
                    reviewAction === ReviewActionEnum.Deny ? "block" : "allow"
                  }list Each checked checkbox results in a new record in the ${
                    reviewAction === ReviewActionEnum.Deny ? "block" : "allow"
                  }list`}
                >
                  Add to{" "}
                  {reviewAction === ReviewActionEnum.Deny ? "Block" : "Allow"}
                  list
                </Label>
              </div>
              <HorizontalRule />
              <div className="mt-2">
                {checkboxDivs.map((checkboxDiv) => checkboxDiv)}
              </div>
              <div>
                <Label className="my-2">Expiration Date</Label>
                <ModernDatePicker
                  input={{
                    onChange: onDateChanged,
                    value: expirationDate,
                  }}
                  label=""
                  placeholder="Select a Date"
                  labelClasses="font-medium text-sm"
                  name="date"
                />
              </div>
            </div>
          )}
        </div>
      </ConfirmModal>
    </div>
  );
}

export default ApproveDenyCaseButtons;
