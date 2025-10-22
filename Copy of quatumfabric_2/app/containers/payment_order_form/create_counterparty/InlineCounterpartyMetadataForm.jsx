import React from "react";
import InlineCounterpartyMetadataRow from "./InlineCounterpartyMetadataRow";

function InlineCounterpartyMetadataForm({ fields }) {
  return (
    <div>
      {fields.length > 0 ? (
        <div className="mb-6">
          <div className="flex flex-row space-x-4">
            <div className="w-1/2">Key</div>
            <div className="w-1/2">Value</div>
            {/* Dummy div to align with delete button */}
            <div className="w-9" />
          </div>
          {fields.map((field, index) => (
            <InlineCounterpartyMetadataRow
              key={field}
              fields={fields}
              field={field}
              index={index}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default InlineCounterpartyMetadataForm;
