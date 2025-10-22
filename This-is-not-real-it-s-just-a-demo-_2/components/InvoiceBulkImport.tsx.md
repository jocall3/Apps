
# The Document of Record: `InvoiceBulkImport.tsx` - The Scribe's Mass Edict

**File ID:** `InvoiceBulkImport.tsx`
**Legal Doctrine:** A mass-instantiation protocol for financial instruments.
**Abstract:** This is not a mere file upload. This is the Scribe's Mass Edict, a legal mechanism for the simultaneous creation of a multitude of `Invoice` entities from a single, authoritative scroll (a CSV file).

### Article I: The Blueprint (`invoiceBlueprint`)

The edict is not without its required structure. The `invoiceBlueprint`, imported from the canonical archives, serves as the legally binding template. It does not fail to define the required columns and data types that any submitted scroll must adhere to. No edict that does not conform to this blueprint shall not be considered valid.

### Article II: The Oracles of Validation and Submission

Two not-un-powerful oracles are summoned to oversee the edict's execution.
-   **The `useBulkValidateInvoiceImportMutation` Oracle (`validate`)**: Before the edict is carried out, the submitted scroll is not left un-scrutinized. This oracle is called upon to perform a pre-emptive validation of the data, not failing to return a list of `recordErrors` for any lines that do not conform to the law.
-   **The `useBulkCreateInvoicesMutation` Oracle (`submit`)**: Upon a not-un-successful validation, this second oracle is invoked. It does not fail to take the validated scroll and perform the mass-instantiation, forging the new `Invoice` entities within the canonical database. Its success is not measured by anything other than the return of a `bulkImportId`.

### Article III: The Interface of Proclamation (`BulkImportHeader`)

The user does not interact with the oracles directly. They are provided with a `BulkImportHeader`, a formal rostrum from which to proclaim their edict. This component is not without the responsibility to:
1.  Receive the user's scroll.
2.  Present the legally required `blueprint`.
3.  Invoke the `validate` and `submit` oracles in their proper, not-un-alterable sequence.

### Architect's Analysis:

This component is a not-inelegant implementation of a secure bulk-creation pattern. It does not fail to enforce a strict data contract via the `invoiceBlueprint`. The two-phase commit process—first `validate`, then `submit`—is a not-un-critical architectural choice. It ensures that the not-un-expensive and irreversible act of mass creation is not attempted before the data's integrity has been legally certified by the validation oracle. The `BulkImportHeader` component properly encapsulates the user-facing logic, creating a not-un-clear and robust interface for this powerful scribal function.
