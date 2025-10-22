import React, { useState } from "react";
import trackEvent from "../../common/utilities/trackEvent";
import requestApi from "../../common/utilities/requestApi";
import { REVERSE_MODAL_EVENTS } from "../../common/constants/analytics";
import {
  ConfirmModal,
  FieldGroup,
  Label,
  SelectField,
} from "../../common/ui-components";
import { useDispatchContext } from "../MessageProvider";

function ReverseModal({
  isOpen,
  setIsOpen,
  paymentOrderData: { direction: paymentOrderDirection, id: paymentOrderId },
}) {
  const [submitting, setSubmitting] = useState(false);
  const [state, setState] = useState({});
  const { dispatchError, dispatchSuccess } = useDispatchContext();

  function onReversalSubmission() {
    const method = "POST";
    const action = `/payment_orders/${paymentOrderId}/reversals`;

    setSubmitting(true);
    trackEvent(null, REVERSE_MODAL_EVENTS.REVERSE_MODAL_SUBMIT_BUTTON_CLICKED);

    requestApi(action, null, method, { ...state })
      .json((reversal) => {
        dispatchSuccess("Reversal initiated");
        setIsOpen(false);
        window.location.href = `/reversals/${reversal.id}`;
      })
      .catch((error) => {
        try {
          const {
            errors: { message },
          } = JSON.parse(error.message);
          dispatchError(message);
        } catch {
          dispatchError("Sorry but we could not initiate this reversal.");
        }
      });
    setSubmitting(false);
  }

  function onReversalCancel() {
    trackEvent(null, REVERSE_MODAL_EVENTS.REVERSE_MODAL_BACK_BUTTON_CLICKED);
    setIsOpen(false);
  }

  return (
    <ConfirmModal
      title="Reverse Payment Order"
      isOpen={isOpen}
      onRequestClose={() => setIsOpen(false)}
      onAfterOpen={() =>
        trackEvent(null, REVERSE_MODAL_EVENTS.REVERSE_MODAL_OPENED)
      }
      confirmText="Initiate Reversal"
      confirmDisabled={submitting}
      onConfirm={onReversalSubmission}
      secondaryButtonDisabled={submitting}
      setIsOpen={onReversalCancel}
    >
      <form className="form-create">
        <div className="form-section">
          <div className="form-row form-row-full flex">
            Please select the reason you are reversing this payment order.
            Payment orders may only be reversed if one of these reasons applies.
          </div>
        </div>
        <div className="form-section">
          <div className="form-row form-row-full flex">
            The reversal should be initiated within 24 hours of discovering the
            error. If you are reversing for an invalid reason or outside of this
            timeline, you will be in violation of NACHA rules.
          </div>
        </div>
        <div className="form-section">
          <div className="form-row form-row-full flex">
            <span>
              {"For more information see our "}
              <a
                href="https://docs.moderntreasury.com/docs/reversing-a-payment-order"
                target="_blank"
                rel="noreferrer"
              >
                Guide to Reversals
              </a>
            </span>
          </div>
        </div>
        <div>
          <div className="form-row-full mt-8 flex">
            <FieldGroup direction="left-to-right">
              <Label id="reversal-reason">Reason for reversal</Label>
              <SelectField
                required
                name="reversal-reason"
                classes="w-80"
                options={[
                  { label: "Duplicate", value: "duplicate" },
                  { label: "Incorrect Amount", value: "incorrect_amount" },
                  {
                    label: "Incorrect Receiving Account",
                    value: "incorrect_receiving_account",
                  },
                  ...(paymentOrderDirection === "credit"
                    ? [
                        {
                          label: "Date Later Than Intended",
                          value: "date_later_than_intended",
                        },
                      ]
                    : []),
                  ...(paymentOrderDirection === "debit"
                    ? [
                        {
                          label: "Date Earlier Than Intended",
                          value: "date_earlier_than_intended",
                        },
                      ]
                    : []),
                ]}
                selectValue={state.reason}
                handleChange={(key, field) => {
                  const { value } = field;
                  setState({ ...state, reason: value });
                }}
              />
            </FieldGroup>
          </div>
        </div>
      </form>
    </ConfirmModal>
  );
}

export default ReverseModal;
