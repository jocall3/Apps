import React, { useState } from "react";
import { Icon, ConfirmModal, Textarea } from "../../../common/ui-components";
import { useAdminUpsertPartnerMatchMutation } from "../../../generated/dashboard/graphqlSchema";
import { useDispatchContext } from "../../MessageProvider";

interface HeadlineSummaryProps {
  partnerSearchId: string;
  headlineSummary: string;
  partnerMatchId: string;
}

export default function HeadlineSummary({
  partnerSearchId,
  partnerMatchId,
  headlineSummary,
}: HeadlineSummaryProps) {
  const [adminUpsertPartnerMatch] = useAdminUpsertPartnerMatchMutation();
  const [summary, setSummary] = useState(headlineSummary);
  const [hasErrorMessage, setHasErrorMessage] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const { dispatchError } = useDispatchContext();

  const onSubmit = () => {
    if (!summary) {
      setHasErrorMessage(true);
      return;
    }
    setOpenModal(false);
    setSummary(summary);
    adminUpsertPartnerMatch({
      variables: {
        input: {
          input: {
            partnerSearchId,
            partnerMatchId,
            customerHeadlineSummary: summary,
          },
        },
      },
    })
      .then(({ data }): void => {
        if (data?.adminUpsertPartnerMatch?.errors.length) {
          dispatchError(data?.adminUpsertPartnerMatch?.errors?.join(", "));
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  return (
    <div>
      <div className="flex">
        <div className="max-w-lg text-gray-500">
          {headlineSummary ||
            "Optional: Summarize the customer's business model for the bank here."}
        </div>
        <button
          className="inline-flex justify-center text-blue-500"
          type="submit"
          onClick={() => setOpenModal(true)}
        >
          <div className="flex pl-1">
            <Icon
              className="self-center text-blue-500"
              iconName="edit"
              size="s"
              color="currentColor"
            />
            <p>Edit</p>
          </div>
        </button>
      </div>
      <ConfirmModal
        isOpen={openModal}
        title="Edit Summary"
        confirmText="Save"
        onConfirm={onSubmit}
        setIsOpen={() => {
          setOpenModal(false);
          setHasErrorMessage(false);
          setSummary(headlineSummary);
        }}
        confirmDisabled={hasErrorMessage}
      >
        <Textarea
          name="comment"
          placeholder="Optional: Summarize the customer's business model for the bank here."
          invalid={hasErrorMessage}
          value={summary}
          onChange={(e) => {
            setSummary(e.target.value);
            setHasErrorMessage(false);
          }}
          rows={5}
        />
        {hasErrorMessage && (
          <p className="text-left text-sm text-red-500 transition-all">
            Required
          </p>
        )}
      </ConfirmModal>
    </div>
  );
}
