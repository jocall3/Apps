import React from "react";
import { Field, reduxForm, formValueSelector, getFormValues } from "redux-form";
import { ClipLoader } from "react-spinners";
import { compose } from "redux";
import { connect } from "react-redux";
import { minValue, required } from "../../common/ui-components/validations";
import webhookEventTypes from "../constants/webhookEventTypes";
import ReduxCheckbox from "../../common/deprecated_redux/ReduxCheckbox";
import ReduxInputField from "../../common/deprecated_redux/ReduxInputField";
import {
  Alert,
  Label,
  SelectField,
  Button,
  Icon,
  FieldGroup,
  Stack,
} from "../../common/ui-components";
import { useActiveComplianceQuery } from "../../generated/dashboard/graphqlSchema";

export const ALL_EVENTS_KEY = "allEvents";
export const SPECIFIC_EVENTS_KEY = "specificEvents";
const MINIMUM_RATE_LIMIT = 20; // Matches value n on backend

// Redux Form does not play nicely with webhook resources that contain dots (e.g. expected_payment.async).
// See: https://stackoverflow.com/questions/47536618/is-there-any-way-to-have-redux-form-ignore-dots-in-a-field-name
const reduxFormString = (entity) => entity.replace(".", "/");
export const webhookEventString = (entity, event) =>
  `${reduxFormString(entity)}-${event}`;
const validateRateLimit = (value) => minValue(MINIMUM_RATE_LIMIT)(value);

function EntityCard({
  entity,
  entityName,
  webhookEvents,
  onSelectEntity,
  selectedEntities,
  reduxChange,
}) {
  const handleCardHeaderSelect = () => {
    const newValue = !selectedEntities.includes(entity);
    onSelectEntity(newValue, entity);
    reduxChange(reduxFormString(entity), newValue);
  };

  return (
    <div className="entity-card rounded-md border border-gray-200 text-gray-800">
      <div
        className="border-b border-gray-100"
        onClick={handleCardHeaderSelect}
        onKeyPress={handleCardHeaderSelect}
        role="button"
        tabIndex="0"
        id={entity}
      >
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center">
            <Field
              component={ReduxCheckbox}
              name={reduxFormString(entity)}
              onClick={(e) => e.stopPropagation()}
              onChange={(e, checked) => {
                onSelectEntity(checked, entity);
              }}
            />
            <p className="pl-2 font-medium">{entityName}</p>
          </div>
          <a
            href={webhookEventTypes[entity].documentationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            <Icon
              className="text-gray-500"
              iconName="help_outlined"
              size="s"
              color="currentColor"
            />
          </a>
        </div>
      </div>
      <Stack className="gap-2 p-4">
        {webhookEvents.map((webhookEvent) => (
          <div
            key={webhookEventString(entity, webhookEvent)}
            className="flex items-center"
          >
            <Field
              component={ReduxCheckbox}
              name={webhookEventString(entity, webhookEvent)}
            />
            <div className="pl-2 font-mono text-gray-800">
              {entity}.{webhookEvent}
            </div>
          </div>
        ))}
      </Stack>
    </div>
  );
}

function WebhookEndpointForm({
  reduxChange,
  selectedEntities,
  showWebhookEvents,
  webhookEndpointsThrottlingEnabled,
  throttlingEnabledForEndpoint,
  basicAuthEnabled,
  formValues,
  activeCompliance,
}) {
  const handleSelectEntity = (checked, entity) => {
    webhookEventTypes[entity].events.forEach((webhookEvent) =>
      reduxChange(webhookEventString(entity, webhookEvent), checked),
    );
  };
  const basicAuthSelectOptions = basicAuthEnabled
    ? ["Enabled", "Disabled", "Edit"]
    : ["Disabled", "Edit"];
  return (
    <div className="webhook-form">
      <Stack className="form-section gap-4">
        <div className="form-group webhook-url-input">
          <Field
            name="url"
            type="text"
            component={ReduxInputField}
            label="Webhook URL"
            validate={[required]}
            required
          />
        </div>
        <FieldGroup direction="left-to-right">
          <Label id="override-decision-checkbox">Basic Authentication</Label>
          <Field
            component={SelectField}
            required
            placeholder={basicAuthSelectOptions[0]}
            name="basicAuthSelection"
            options={basicAuthSelectOptions.map((o) => ({
              value: o,
              label: o,
            }))}
            selectValue={formValues.basicAuthSelection}
          />
        </FieldGroup>
        {formValues.basicAuthSelection === "Edit" && (
          <>
            <div className="form-group webhook-url-input">
              <Field
                name="username"
                type="text"
                component={ReduxInputField}
                label="Username"
              />
            </div>
            <div className="form-group webhook-url-input">
              <Field
                name="password"
                type="password"
                component={ReduxInputField}
                label="Password"
              />
            </div>
          </>
        )}
        {webhookEndpointsThrottlingEnabled && (
          <div className="flex items-center pb-2.5">
            <Field
              name="throttlingEnabled"
              type="checkbox"
              component={ReduxCheckbox}
            />
            <p className="pl-2">Enable throttling for this endpoint?</p>
          </div>
        )}
        {throttlingEnabledForEndpoint && (
          <div className="form-group webhook-url-input">
            <Field
              name="rateLimit"
              type="number"
              // Note: stops behaviour where the value changes on scroll
              onFocus={(e) =>
                e.target.addEventListener(
                  "wheel",
                  (ev) => {
                    ev.preventDefault();
                  },
                  { passive: false },
                )
              }
              validate={[validateRateLimit, required]}
              component={ReduxInputField}
              label="Webhook Notification Rate Limit (requests per second)"
            />
          </div>
        )}
        <Stack className="webhook-events-header gap-2">
          <div className="text-base font-medium">Events to send</div>
          <Stack className="webhook-event-configuration gap-1">
            <div className="radio-button flex items-center gap-2">
              <Field
                type="radio"
                name="webhookEventConfiguration"
                value={SPECIFIC_EVENTS_KEY}
                component="input"
                className="action-padding"
                id={SPECIFIC_EVENTS_KEY}
              />
              <Label id={SPECIFIC_EVENTS_KEY}>Select individual events</Label>
            </div>
            <div className="radio-button flex items-center gap-2">
              <Field
                type="radio"
                name="webhookEventConfiguration"
                value={ALL_EVENTS_KEY}
                component="input"
                className="action-padding"
                id={ALL_EVENTS_KEY}
              />
              <Label id={ALL_EVENTS_KEY}>Receive all events</Label>
            </div>
          </Stack>
        </Stack>
        {showWebhookEvents && (
          <Stack className="entity-cards gap-4">
            {Object.keys(webhookEventTypes)
              .filter(
                (webhookEntity) =>
                  activeCompliance ||
                  !["case", "decision"].includes(webhookEntity),
              )
              .map((webhookEntity) => (
                <EntityCard
                  key={webhookEntity}
                  entityName={webhookEventTypes[webhookEntity].name}
                  webhookEvents={webhookEventTypes[webhookEntity].events}
                  entity={webhookEntity}
                  reduxChange={reduxChange}
                  onSelectEntity={handleSelectEntity}
                  selectedEntities={selectedEntities}
                />
              ))}
          </Stack>
        )}
        {!showWebhookEvents && (
          <Alert alertType="warning" iconAlignment="start">
            <p className="mb-2">
              Selecting this option subscribes your Webhook Endpoint to all
              event types Modern Treasury currently supports, as well as any we
              might introduce in the future. Maintaining Endpoints reliably in
              this mode may require more effort since the introduction of new
              types of events may alter the profile of the traffic your Endpoint
              receives.
            </p>
            <p>
              {"Modern Treasury "}
              <a href="https://docs.moderntreasury.com/platform/docs/webhook-endpoint-best-practices">
                recommends
              </a>
              {
                " subscribing to the minimal set of events required by your use case."
              }
            </p>
          </Alert>
        )}
      </Stack>
    </div>
  );
}

function WebhookEndpointDetails({
  handleSubmit,
  submitting,
  errorMessage,
  change: reduxChange,
  selectedEntities,
  showWebhookEvents,
  webhookEndpointsThrottlingEnabled,
  throttlingEnabledForEndpoint,
  basicAuthEnabled,
  formValues,
}) {
  const { data: activeComplianceData } = useActiveComplianceQuery();
  const activeCompliance = activeComplianceData?.products.totalCount === 1;

  return (
    <div className="webhook-form-container">
      <form autoComplete="off" className="form-create webhook-form">
        <WebhookEndpointForm
          reduxChange={reduxChange}
          selectedEntities={selectedEntities}
          formValues={formValues}
          showWebhookEvents={showWebhookEvents}
          basicAuthEnabled={basicAuthEnabled}
          webhookEndpointsThrottlingEnabled={webhookEndpointsThrottlingEnabled}
          throttlingEnabledForEndpoint={throttlingEnabledForEndpoint}
          activeCompliance={activeCompliance}
        />

        <div className="form-group form-group-submit">
          <Button
            buttonType="primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            Save
          </Button>
          {submitting ? (
            <ClipLoader
              loaderStyle={{ verticalAlign: "middle", marginLeft: "1rem" }}
            />
          ) : undefined}
          {errorMessage && (
            <span className="error-message">{errorMessage}</span>
          )}
        </div>
      </form>
    </div>
  );
}

const selector = formValueSelector("webhookEndpoint");

const mapStateToProps = (state, ownProps) => {
  const selectedEntities = Object.keys(webhookEventTypes).reduce(
    (acc, entity) => {
      if (
        webhookEventTypes[entity].events.every(
          (event) => !!selector(state, webhookEventString(entity, event)),
        )
      ) {
        acc.push(entity);
      }
      return acc;
    },
    [],
  );
  const initialValues = Object.fromEntries(
    Object.entries(ownProps.initialValues).map(([key, value]) => [
      reduxFormString(key),
      value,
    ]),
  );
  return {
    formValues: getFormValues("webhookEndpoint")(state) || {},
    selectedEntities,
    showWebhookEvents:
      selector(state, "webhookEventConfiguration") === SPECIFIC_EVENTS_KEY,
    initialValues,
    basicAuthEnabled: initialValues.basicAuthEnabled,
    throttlingEnabledForEndpoint: selector(state, "throttlingEnabled"),
  };
};

export default compose(
  connect(mapStateToProps),
  reduxForm({ form: "webhookEndpoint" }),
)(WebhookEndpointDetails);
