import React from "react";
import ReduxInputField from "../../common/deprecated_redux/ReduxInputField";
import { Button, Icon } from "../../common/ui-components";

export function IPAllowlistForm({
  enabled,
  ipAllowlist,
  setIpAllowlist,
}: {
  enabled: boolean;
  ipAllowlist: string[];
  setIpAllowlist: (data: string[]) => void;
}) {
  function onIPAllowlistChange(
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) {
    const {
      target: { value },
    } = e;

    const newData = [...ipAllowlist];
    newData.splice(index, 1, value);

    setIpAllowlist(newData);
  }

  return (
    <div className="form-subsection bg-gray-50">
      <h3>
        <span>Allowed IPs</span>
        <div className="header-hint">
          Note that if you set this, only requests from this IP will be accepted
        </div>
      </h3>
      {ipAllowlist.map((value, index) => (
        <div
          className="subsection-row subsection-row-with-action"
          key={`$ipAllowlist-${index.toString()}`}
        >
          <ReduxInputField
            input={{
              name: `$ipAllowlist[${index}]`,
              onChange: (e) => onIPAllowlistChange(e, index),
              value,
            }}
            disabled={!enabled}
          />
          {enabled && (
            <Button
              onClick={() => {
                if (ipAllowlist.length === 1) {
                  setIpAllowlist([]);
                } else {
                  const newData = [...ipAllowlist];
                  newData.splice(index, 1);
                  setIpAllowlist([...newData]);
                }
              }}
            >
              <Icon
                iconName="clear"
                size="xs"
                color="currentColor"
                className="text-gray-300"
              />
            </Button>
          )}
        </div>
      ))}
      {enabled && (
        <Button
          id="add-ip-btn"
          onClick={() => setIpAllowlist([...ipAllowlist, ""])}
        >
          <Icon iconName="add" />
          <span>Add</span>
        </Button>
      )}
    </div>
  );
}
