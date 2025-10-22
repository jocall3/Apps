import React from "react";
import { Button, Icon } from "~/common/ui-components";
import ContentCardGroup, {
  ContentCardGroupItem,
} from "~/common/ui-components/ContentCardGroup/ContentCardGroup";
import {
  Product__StatusEnum,
  Product__TypeEnum,
  useExploreSolutionsQuery,
} from "~/generated/dashboard/graphqlSchema";

const productMap = {
  [Product__TypeEnum.Payments]: (
    <ContentCardGroupItem
      heading="Reconciliation"
      body="Automate payments from initiation to reconciliation, we could put a little bit of copy here to entice folks."
      icon="link"
    />
  ),
  [Product__TypeEnum.Compliance]: (
    <ContentCardGroupItem
      heading="Compliance"
      body="Get to market faster with AML compliance and fraud prevention built into payments from day one."
      icon="link"
    />
  ),
  [Product__TypeEnum.Ledgers]: (
    <ContentCardGroupItem
      heading="Ledgers"
      body="A scalable source of truth for the transactions and balances in your platform."
      icon="link"
    />
  ),
  [Product__TypeEnum.VirtualAccounts]: (
    <ContentCardGroupItem
      heading="Virtual Accounts"
      body="Create and manage virtual accounts within your bank accounts via a simple API and web app."
      icon="link"
    />
  ),
};

/**
 * A widget to display content to user.
 */
export default function ExploreWidget() {
  const { data, loading } = useExploreSolutionsQuery({
    fetchPolicy: "cache-first",
  });

  const inactiveProducts =
    loading || !data
      ? []
      : data?.currentOrganization?.products.reduce<Array<Product__TypeEnum>>(
          (acc, value) => {
            if (value.status !== Product__StatusEnum.Active) {
              return [...acc, value.productType];
            }
            return acc;
          },
          [],
        );

  if (inactiveProducts.length === 0) {
    return null;
  }

  return (
    <ContentCardGroup
      className="my-12"
      heading="Explore Solutions"
      body="Modern Treasury’s suite of APIs move finance and product teams forward with faster payments, automatic reconciliation, and real-time financial data."
      action={
        <Button
          buttonType="primary"
          onClick={() => {
            window
              .open("https://www.moderntreasury.com/talk-to-us", "_blank")
              ?.focus();
          }}
        >
          Contact Sales
          <Icon iconName="external_link" color="currentColor" size="s" />
        </Button>
      }
      items={inactiveProducts
        ?.filter((p) => p !== Product__TypeEnum.Compliance)
        .map((product: Product__TypeEnum) => productMap[product])}
    />
  );
}
