import React, { useEffect, useMemo, useState } from "react";
import { ClipLoader } from "react-spinners";
import ReactTooltip from "react-tooltip";
import { INVITATION_FIELDS } from "../../common/constants";
import ReduxCheckbox from "../../common/deprecated_redux/ReduxCheckbox";
import ReduxInputField from "../../common/deprecated_redux/ReduxInputField";
import ReduxSelectBar from "../../common/deprecated_redux/ReduxSelectBar";
import {
  Alert,
  FieldGroup,
  Label,
  ConfirmModal,
  SelectField,
  Tooltip,
} from "../../common/ui-components";
import {
  CustomDomain__VerificationStatusEnum,
  useCustomEmailDomainViewQuery,
} from "../../generated/dashboard/graphqlSchema";
import { MT_MAIL_DOMAIN_ID } from "../containers/custom_domain/CustomEmailDomainActionItem";
import { DispatchMessageFnType, useDispatchContext } from "../MessageProvider";

interface InviteCounterpartyModalProps {
  onInvite: (
    counterpartyId: string,
    invitationForm: Record<string, unknown>,
    dispatchSuccess: DispatchMessageFnType["dispatchSuccess"],
    dispatchError: DispatchMessageFnType["dispatchError"],
  ) => Promise<boolean>;
  counterpartyId: string;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  canManageCustomEmailDomains: boolean;
}

function InviteCounterpartyModal({
  onInvite,
  counterpartyId,
  isOpen,
  setIsOpen,
  canManageCustomEmailDomains,
}: InviteCounterpartyModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [stateErrorMessage, setStateErrorMessage] = useState<string>();
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [invitationForm, setInvitationForm] = useState({
    fields: {
      [INVITATION_FIELDS.nameOnAccount]: true,
      [INVITATION_FIELDS.accountType]: true,
      [INVITATION_FIELDS.accountNumber]: true,
      [INVITATION_FIELDS.routingNumber]: true,
      [INVITATION_FIELDS.address]: true,
    },
    direction: "credit",
    customRedirect: "",
    send_from_domain_id: "",
  });

  const { data, loading, error: cedError } = useCustomEmailDomainViewQuery();

  const defaultSendingDomainNode =
    loading || cedError || !data
      ? null
      : data?.customEmailDomains?.edges.find((edge) => edge.node.default)?.node;

  useEffect(() => {
    setInvitationForm({
      ...invitationForm,
      send_from_domain_id: defaultSendingDomainNode?.id ?? MT_MAIL_DOMAIN_ID,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultSendingDomainNode]);

  const verifiedCustomEmailDomainsOptions = useMemo(
    () =>
      loading || cedError || !data
        ? []
        : data.customEmailDomains?.edges
            .filter(
              (edge) =>
                edge.node.verificationStatus ===
                CustomDomain__VerificationStatusEnum.Verified,
            )
            .map(({ node }) => ({
              value: node.id,
              label: node.domain,
            })),
    [loading, cedError, data],
  );

  const {
    fields: {
      name,
      nameOnAccount,
      accountType,
      accountNumber,
      ibanNumber,
      clabeNumber,
      walletAddress,
      panNumber,
      routingNumber,
      abaWireRoutingNumber,
      swiftCode,
      auBsb,
      caCpa,
      cnaps,
      dkInterbankClearingCode,
      gbSortCode,
      hkInterbankClearingCode,
      huInterbankClearingCode,
      idSknbiCode,
      inIfsc,
      jpZenginCode,
      seBankgiroClearingCode,
      brCodigo,
      myBranchCode,
      nzNationalClearingCode,
      address,
      taxpayerIdentifier,
    },
    direction,
    customRedirect,
  } = invitationForm;

  function handleInvite() {
    setSubmitting(true);
    onInvite(counterpartyId, invitationForm, dispatchSuccess, dispatchError)
      .then(() => setIsOpen(false))
      .catch((error: Error) => {
        try {
          const {
            errors: { message },
          } = JSON.parse(error.message) as { errors: { message: string } };
          setStateErrorMessage(message);
        } catch (e) {
          setStateErrorMessage("An error occurred");
        }
      })
      .finally(() => setSubmitting(false));
  }

  return (
    <ConfirmModal
      title="Send Invitation"
      isOpen={isOpen}
      setIsOpen={() => setIsOpen(false)}
      confirmText="Invite"
      onConfirm={handleInvite}
      confirmDisabled={submitting}
      bodyClassName="max-h-[75vh] overflow-y-auto"
    >
      {stateErrorMessage && (
        <div className="pb-4">
          <Alert onClear={() => setStateErrorMessage("")} alertType="danger">
            {stateErrorMessage}
          </Alert>
        </div>
      )}

      <form className="form-create">
        <div>
          <div className="form-row form-row-full flex">
            <FieldGroup>
              <Label id="pay_charge_counterparty">
                Do you plan to pay or charge the counterparty?
              </Label>
              <ReduxSelectBar
                name="pay_charge_counterparty"
                required
                selectOptions={[
                  { text: "Pay", value: "credit" },
                  { text: "Charge", value: "debit" },
                ]}
                input={{
                  onChange: (val) =>
                    setInvitationForm({
                      ...invitationForm,
                      direction: val as string,
                    }),
                  value: direction,
                }}
              />
            </FieldGroup>
          </div>

          <div className="form-row form-row-full flex">
            <div className="form-group">
              <Label>What information do you need to collect?</Label>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="name"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: { ...invitationForm.fields, name: !name },
                        }),
                      checked: !!name,
                    }}
                  />
                  <Label id="name">Counterparty Name</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="nameOnAccount"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            nameOnAccount: !nameOnAccount,
                          },
                        }),
                      checked: !!nameOnAccount,
                    }}
                  />
                  <Label id="nameOnAccount">Name on Account</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="accountType"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            accountType: !accountType,
                          },
                        }),
                      checked: !!accountType,
                    }}
                  />
                  <Label id="accountType">Account Type</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="accountNumber"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            accountNumber: !accountNumber,
                          },
                        }),
                      checked: !!accountNumber,
                    }}
                  />
                  <Label id="accountNumber">Account Number</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="ibanNumber"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            ibanNumber: !ibanNumber,
                          },
                        }),
                      checked: !!ibanNumber,
                    }}
                  />
                  <Label id="ibanNumber">IBAN Number</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="clabeNumber"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            clabeNumber: !clabeNumber,
                          },
                        }),
                      checked: !!clabeNumber,
                    }}
                  />
                  <Label id="clabeNumber">CLABE Number</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="walletAddress"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            walletAddress: !walletAddress,
                          },
                        }),
                      checked: !!walletAddress,
                    }}
                  />
                  <Label id="walletAddress">Wallet Address</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="panNumber"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            panNumber: !panNumber,
                          },
                        }),
                      checked: !!panNumber,
                    }}
                  />
                  <Label id="panNumber">PAN</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="routingNumber"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            routingNumber: !routingNumber,
                          },
                        }),
                      checked: !!routingNumber,
                    }}
                  />
                  <Label id="routingNumber">ABA Routing Number</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="abaWireRoutingNumber"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            abaWireRoutingNumber: !abaWireRoutingNumber,
                          },
                        }),
                      checked: !!abaWireRoutingNumber,
                    }}
                  />
                  <Label id="abaWireRoutingNumber">
                    ABA Wire Routing Number
                  </Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="swiftCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            swiftCode: !swiftCode,
                          },
                        }),
                      checked: !!swiftCode,
                    }}
                  />
                  <Label id="swiftCode">SWIFT Code</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="auBsb"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: { ...invitationForm.fields, auBsb: !auBsb },
                        }),
                      checked: !!auBsb,
                    }}
                  />
                  <Label id="auBsb">Australian BSB</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="caCpa"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: { ...invitationForm.fields, caCpa: !caCpa },
                        }),
                      checked: !!caCpa,
                    }}
                  />
                  <Label id="caCpa">Canadian Routing Number</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="cnaps"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: { ...invitationForm.fields, cnaps: !cnaps },
                        }),
                      checked: !!cnaps,
                    }}
                  />
                  <Label id="cnaps">CNAPS Code</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="gbSortCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            gbSortCode: !gbSortCode,
                          },
                        }),
                      checked: !!gbSortCode,
                    }}
                  />
                  <Label id="gbSortCode">GB Sort Code</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="inIfsc"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: { ...invitationForm.fields, inIfsc: !inIfsc },
                        }),
                      checked: !!inIfsc,
                    }}
                  />
                  <Label id="inIfsc">IFSC Code</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="jpZenginCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            jpZenginCode: !jpZenginCode,
                          },
                        }),
                      checked: !!jpZenginCode,
                    }}
                  />
                  <Label id="jpZenginCode">Zengin Code</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="seBankgiroClearingCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            seBankgiroClearingCode: !seBankgiroClearingCode,
                          },
                        }),
                      checked: !!seBankgiroClearingCode,
                    }}
                  />
                  <Label id="seBankgiroClearingCode">
                    Swedish Clearing Number
                  </Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="brCodigo"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            brCodigo: !brCodigo,
                          },
                        }),
                      checked: !!brCodigo,
                    }}
                  />
                  <Label id="brCodigo">Brazilian Codigo</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="myBranchCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            myBranchCode: !myBranchCode,
                          },
                        }),
                      checked: !!myBranchCode,
                    }}
                  />
                  <Label id="myBranchCode">Malaysian Branch Code</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="nzNationalClearingCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            nzNationalClearingCode: !nzNationalClearingCode,
                          },
                        }),
                      checked: !!nzNationalClearingCode,
                    }}
                  />
                  <Label id="nzNationalClearingCode">New Zealand NCC</Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="hkInterbankClearingCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            hkInterbankClearingCode: !hkInterbankClearingCode,
                          },
                        }),
                      checked: !!hkInterbankClearingCode,
                    }}
                  />
                  <Label id="hkInterbankClearingCode">
                    HK Interbank Clearing Code
                  </Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="dkInterbankClearingCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            dkInterbankClearingCode: !dkInterbankClearingCode,
                          },
                        }),
                      checked: !!dkInterbankClearingCode,
                    }}
                  />
                  <Label id="dkInterbankClearingCode">
                    DK Interbank Clearing Code
                  </Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="huInterbankClearingCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            huInterbankClearingCode: !huInterbankClearingCode,
                          },
                        }),
                      checked: !!huInterbankClearingCode,
                    }}
                  />
                  <Label id="huInterbankClearingCode">
                    HU Interbank Clearing Code
                  </Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="idSknbiCode"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            idSknbiCode: !idSknbiCode,
                          },
                        }),
                      checked: !!idSknbiCode,
                    }}
                  />
                  <Label id="hkInterbankClearingCode">
                    HK Interbank Clearing Code
                  </Label>
                </FieldGroup>
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="address"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            address: !address,
                          },
                        }),
                      checked: !!address,
                    }}
                  />
                  <Label id="address">Address</Label>
                </FieldGroup>
              </div>
              <div className="form-row flex">
                <FieldGroup direction="left-to-right">
                  <ReduxCheckbox
                    id="taxpayerIdentifier"
                    input={{
                      onChange: () =>
                        setInvitationForm({
                          ...invitationForm,
                          fields: {
                            ...invitationForm.fields,
                            taxpayerIdentifier: !taxpayerIdentifier,
                          },
                        }),
                      checked: !!taxpayerIdentifier,
                    }}
                  />
                  <Label id="taxpayerIdentifier">
                    Taxpayer Identification Number
                  </Label>
                </FieldGroup>
              </div>
            </div>
          </div>

          <div className="form-row form-row-full flex">
            <ReduxInputField
              optionalLabel="Optional"
              label="Custom Redirect URL"
              input={{
                onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                  setInvitationForm({
                    ...invitationForm,
                    customRedirect: e.target.value,
                  }),
                value: customRedirect,
                name: "customRedirect",
              }}
            />
          </div>
          <div className="form-row form-row-full flex">
            <FieldGroup>
              <Label id="sendFromDomain">Send from domain</Label>
              <p className="text-xs">
                Emails sent to this counterparty will be sent from this domain.
                <a href="https://docs.moderntreasury.com/docs/custom-email-domains">
                  &nbsp; Learn more.
                </a>
                {!canManageCustomEmailDomains && (
                  <>
                    <Tooltip
                      className="ml-1"
                      data-for="send-from-domain-tip"
                      data-tip="You don't have permission to change the senders domain"
                    />
                    <ReactTooltip id="send-from-domain-tip" multiline />
                  </>
                )}
              </p>
              <SelectField
                id="sendFromDomain"
                selectValue={invitationForm.send_from_domain_id}
                disabled={!canManageCustomEmailDomains}
                placeholder={
                  defaultSendingDomainNode?.domain ?? MT_MAIL_DOMAIN_ID
                }
                options={verifiedCustomEmailDomainsOptions}
                handleChange={(value: string) =>
                  setInvitationForm({
                    ...invitationForm,
                    send_from_domain_id: value,
                  })
                }
                required
              />
            </FieldGroup>
          </div>
        </div>

        <div className="form-group">
          {submitting && (
            <ClipLoader
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              loaderStyle={{ verticalAlign: "middle", marginLeft: "1rem" }}
            />
          )}
        </div>
      </form>
    </ConfirmModal>
  );
}

export default InviteCounterpartyModal;
