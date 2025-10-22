import React from "react";
import { AccountNumberTypeEnum } from "../../generated/dashboard/graphqlSchema";
import AccountDetailAccountNumber from "../components/account_number/AccountDetailAccountNumber";

export interface AccountDetailRowLabel {
  [id: string]: string;
}

export interface AccountDetailRowValue {
  [id: string]: JSX.Element;
}

export function accountNumberLabelMapping(
  accountDetails?: {
    accountNumber: string;
    accountNumberType?: AccountNumberTypeEnum | null;
    id: string;
    parentAccountType: string;
  }[],
): AccountDetailRowLabel {
  if (!accountDetails) {
    return {};
  }

  const accountNumbers = accountDetails.map(
    (accountDetail): AccountDetailRowLabel => {
      if (
        accountDetail.parentAccountType === "VirtualAccount" &&
        accountDetail?.accountNumberType === AccountNumberTypeEnum.Other
      ) {
        return { [accountDetail.id]: "Virtual Account Number" };
      }

      let accountNumberContent: string;
      switch (accountDetail?.accountNumberType) {
        case AccountNumberTypeEnum.Iban:
          accountNumberContent = "IBAN Number";
          break;
        case AccountNumberTypeEnum.Clabe:
          accountNumberContent = "CLABE Number";
          break;
        case AccountNumberTypeEnum.WalletAddress:
          accountNumberContent = "Wallet Address";
          break;
        case AccountNumberTypeEnum.Other:
        default:
          accountNumberContent = "Account Number";
      }

      return { [accountDetail.id]: accountNumberContent };
    },
  );

  return accountNumbers.reduce(
    (result, current): AccountDetailRowLabel => Object.assign(result, current),
    {},
  );
}

export function accountNumberValueMapping(
  accountDetails: {
    accountNumber: string;
    accountNumberType?: AccountNumberTypeEnum | null;
    id: string;
  }[],
): AccountDetailRowValue {
  return accountDetails.reduce(
    (previousValue, accountDetail): AccountDetailRowValue => ({
      ...previousValue,
      [accountDetail.id]: (
        <AccountDetailAccountNumber
          key={accountDetail.id}
          accountDetailId={accountDetail.id}
          partialAccountNumber={accountDetail.accountNumber}
        />
      ),
    }),
    {},
  );
}
