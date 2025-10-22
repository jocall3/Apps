import React from "react";
import { LoadingLine } from "../../../common/ui-components";
import NotFound from "../../../errors/components/NotFound";
import { usePublishableKeyViewQuery } from "../../../generated/dashboard/graphqlSchema";
import PublishableKeyForm from "../../components/PublishableKeyForm";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

interface PublishableKeyFormInput {
  id?: string;
  name?: string;
  domainAllowlist?: string[];
}
interface EditProps {
  match: {
    params: {
      publishable_key_id: string;
    };
  };
}

function PublishableKeyEdit({
  match: {
    params: { publishable_key_id: id },
  },
}: EditProps) {
  const { data, loading, error } = usePublishableKeyViewQuery({
    variables: { id },
  });

  if (!data?.publishableKey || loading) {
    return <LoadingLine />;
  }

  const publishableKeyData: PublishableKeyFormInput = {
    id: data.publishableKey.id,
    name: data.publishableKey.name,
    domainAllowlist: data.publishableKey.domainAllowlist,
  };

  return (
    <PageHeader
      hideBreadCrumbs
      title={`Update ${publishableKeyData.name ?? ""}`}
    >
      {error ? (
        <NotFound
          message="Publishable Key could not be found."
          ctaText="Reload"
          onCtaClick={() => window.location.reload()}
        />
      ) : (
        <PublishableKeyForm
          publishableKeyId={id}
          isEditing
          publishableKeyData={publishableKeyData}
        />
      )}
    </PageHeader>
  );
}

export default PublishableKeyEdit;
