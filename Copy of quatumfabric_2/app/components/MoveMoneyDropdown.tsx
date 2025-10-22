import React from "react";
import {
  Icon,
  Popover,
  ActionItem,
  PopoverPanel,
  PopoverTrigger,
  ButtonClickEventTypes,
} from "../../common/ui-components";
import { handleLinkClick } from "../../common/utilities/handleLinkClick";

export default function MoveMoneyDropdown() {
  return (
    <div id="move-money-dropdown" className="flex-end">
      <Popover>
        <PopoverTrigger buttonType="primary">
          Move Money
          <Icon
            iconName="chevron_down"
            size="s"
            color="currentColor"
            className="text-white"
          />
        </PopoverTrigger>
        <PopoverPanel anchorOrigin={{ horizontal: "right" }}>
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick("/payment_orders/new", event);
            }}
          >
            <div id="counterparty">Create a Payment Order</div>
          </ActionItem>
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick("/payment_orders/bulk_imports/new", event);
            }}
          >
            <div id="counterparty">Create a Bulk Payment Order</div>
          </ActionItem>
          <ActionItem
            onClick={(event: ButtonClickEventTypes) => {
              handleLinkClick("/sweeps/new", event);
            }}
          >
            <div id="bulk-counterparty">Create a Sweep Rule</div>
          </ActionItem>
        </PopoverPanel>
      </Popover>
    </div>
  );
}
