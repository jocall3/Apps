import { Field, Form, Formik, FormikProps } from "formik";
import React, { useEffect, useRef, useState } from "react";
import * as Yup from "yup";
import { findIndex } from "lodash";
import { useHistory } from "react-router";
import {
  FormikCheckboxField,
  FormikErrorMessage,
  FormikInputField,
} from "~/common/formik";
import {
  Button,
  FieldGroup,
  Heading,
  Icon,
  Input,
  Label,
  PageHeader,
  Stack,
} from "~/common/ui-components";
import {
  useCategorizationMetadataValuesHomeLazyQuery,
  useDiscardCategorizationMetadataKeyMutation,
  useUpsertCategorizationMetadataMutation,
  useUpsertCategorizationMetadataKeyViewQuery,
} from "~/generated/dashboard/graphqlSchema";
import { ButtonType } from "~/common/ui-components/Button/Button";
import { cn } from "~/common/utilities/cn";
import { INITIAL_PAGINATION } from "~/app/components/EntityTableView";
import useErrorBanner from "~/common/utilities/useErrorBanner";
import CreateCategorizationMetadataValueModal from "./CreateCategorizationMetadataValueModal";

interface CategorizationMetadataValueListItemProps {
  categorizationMetadataValue: { name: string; id: string };
  buttonAction: ({ id, name }: { id: string; name: string }) => void;
  buttonClass?: string;
  buttonText: string;
  buttonType: ButtonType;
  icon?: React.ReactNode;
}

export function CategorizationMetadataValueListItem({
  categorizationMetadataValue,
  buttonAction,
  buttonClass,
  buttonText,
  buttonType,
  icon,
}: CategorizationMetadataValueListItemProps): JSX.Element {
  return (
    <li className="flex items-center justify-between border-b border-gray-100 px-3 py-4">
      <div className="mr-4">
        <p className="text-base">{categorizationMetadataValue?.name}</p>
      </div>
      <Button
        className={cn(buttonClass, "focus:outline-none")}
        buttonType={buttonType}
        onClick={() =>
          buttonAction({
            id: categorizationMetadataValue.id,
            name: categorizationMetadataValue.name,
          })
        }
      >
        {icon}
        {buttonText}
      </Button>
    </li>
  );
}

function CategorizationMetadataValuesList(props: {
  title: string;
  categorizationMetadataValues: { id: string; name: string }[];
  onNextPage?: () => void;
  loading: boolean;
  buttonAction: (value: { name: string; id: string }) => void;
  removeAll: (value: { name: string; id: string }[]) => void;
  searchBar?: boolean;
  onSearch?: (value: string) => void;
  searchTerm?: string | undefined;
  buttonType?: "primary" | "destructive" | "secondary";
  buttonText: string;
  buttonClass: string;
  icon?: React.ReactNode;
  isModalOpen: boolean;
  setIsModalOpen: (isModalOpen: boolean) => void;
  hasMore: boolean;
}) {
  const {
    title,
    categorizationMetadataValues,
    onNextPage,
    loading,
    buttonAction,
    removeAll,
    searchBar,
    searchTerm,
    onSearch,
    buttonType,
    buttonText,
    icon,
    buttonClass,
    isModalOpen,
    setIsModalOpen,
    hasMore,
  } = props;

  return (
    <div className="flex flex-col">
      <div className="flex min-h-16 items-center justify-between gap-6 border-b border-gray-100 px-6 py-4">
        <Heading level="h3" size="l">
          {title}
        </Heading>
        {searchBar && (
          <Input
            name="categorizationMetadataValueSearch"
            placeholder="Search for a value"
            prefixIconName="search"
            prefixIconSize="s"
            type="text"
            value={searchTerm ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onSearch && onSearch(e.target.value)
            }
          />
        )}
      </div>
      <div className="flex-none">
        <div className="h-80 max-h-80 min-h-80 overflow-y-scroll">
          {categorizationMetadataValues.length === 0 && (
            <div className="flex h-full w-full items-center justify-center">
              No results.
            </div>
          )}
          <ul>
            {categorizationMetadataValues.map((categorizationMetadataValue) => (
              <CategorizationMetadataValueListItem
                key={categorizationMetadataValue?.id}
                categorizationMetadataValue={categorizationMetadataValue}
                buttonAction={buttonAction}
                buttonClass={buttonClass}
                buttonText={buttonText}
                buttonType={buttonType as ButtonType}
                icon={icon}
              />
            ))}
            {hasMore && (
              <li className="flex justify-between border-b border-gray-100 px-3 py-4">
                <Button
                  buttonType="link"
                  onClick={() => {
                    void (onNextPage && onNextPage());
                  }}
                >
                  Load More
                </Button>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="flex h-16 max-h-16 min-h-16 flex-col justify-center border-t border-gray-100">
        <div className="flex items-center justify-between px-3 py-2">
          <div>
            <p className="text-base font-bold text-gray-500">
              {loading
                ? `Loading...`
                : `${categorizationMetadataValues.length} ${
                    categorizationMetadataValues.length === 1
                      ? "Value"
                      : "Values"
                  }`}
            </p>
          </div>
          <div className="flex">
            <Button
              buttonType="secondary"
              className="mr-2"
              disabled={categorizationMetadataValues.length === 0}
              onClick={() => {
                removeAll(categorizationMetadataValues);
              }}
            >
              {buttonText} All Values
            </Button>
            <Button
              buttonType="primary"
              className="mr-2"
              disabled={isModalOpen}
              onClick={() => setIsModalOpen(true)}
            >
              Add Values
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CategorizationMetadataValidationFormValues {
  name: string;
  description: string;
  adminAccess: boolean[];
}

interface CategorizationMetadataValidationFormViewProps {
  match: {
    params: {
      metadata_validation_id: string;
    };
  };
}

function CategorizationMetadataValidationForm({
  match: {
    params: { metadata_validation_id: categorizationMetadataKeyId },
  },
}: CategorizationMetadataValidationFormViewProps) {
  const history = useHistory();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [valuesToAdd, setValuesToAdd] = useState<
    { name: string; id: string }[]
  >([]);
  const [valuesToDelete, setValuesToDelete] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const flashError = useErrorBanner();
  const [upsertCategorizationMetadata] =
    useUpsertCategorizationMetadataMutation();

  const [
    categorizationMetadataValuesLoading,
    setCategorizationMetadataValuesLoading,
  ] = useState<boolean>(true);
  const [options, setOptions] = useState<{ id: string; name: string }[]>([]);
  const [afterCursor, setAfterCursor] = useState<string>("");
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [getCategorizationMetadataValues] =
    useCategorizationMetadataValuesHomeLazyQuery();
  const [discardCategorizationMetadataKey] =
    useDiscardCategorizationMetadataKeyMutation();
  const formikRef =
    useRef<FormikProps<CategorizationMetadataValidationFormValues>>();

  useEffect(() => {
    const loadInitialEntities = async () => {
      setCategorizationMetadataValuesLoading(true);
      const response = await getCategorizationMetadataValues({
        variables: {
          first: INITIAL_PAGINATION.perPage,
          categorizationMetadataKeyId,
        },
      });

      const formattedOptions =
        response?.data?.categorizationMetadataValues?.edges?.map(
          ({ node }) => ({
            id: node.id,
            name: node.name,
          }),
        );

      setOptions(formattedOptions || []);
      setAfterCursor(
        response?.data?.categorizationMetadataValues?.pageInfo?.endCursor || "",
      );
      setHasNextPage(
        response?.data?.categorizationMetadataValues?.pageInfo?.hasNextPage ||
          false,
      );
      setCategorizationMetadataValuesLoading(false);
    };

    if (categorizationMetadataKeyId) {
      void loadInitialEntities();
    } else {
      setCategorizationMetadataValuesLoading(false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefetch = async (name: string, loadMore = false) => {
    const updatedName = name !== "" ? name : undefined;
    const after = loadMore ? afterCursor : undefined;
    const initialVariables = { name: updatedName };

    const response = await getCategorizationMetadataValues({
      variables: {
        categorizationMetadataKeyId,
        after,
        ...initialVariables,
      },
    });

    const formattedOptions =
      response?.data?.categorizationMetadataValues?.edges?.map(({ node }) => ({
        id: node.id,
        name: node.name,
      }));

    if (formattedOptions) {
      const updatedOptions = loadMore
        ? [...options, ...formattedOptions]
        : [...formattedOptions];
      setOptions(updatedOptions);
      setAfterCursor(
        response?.data?.categorizationMetadataValues?.pageInfo?.endCursor || "",
      );
      setHasNextPage(
        response?.data?.categorizationMetadataValues?.pageInfo?.hasNextPage ||
          false,
      );
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    void handleRefetch(value);
  };

  const handleLoadMore = async () => {
    setCategorizationMetadataValuesLoading(true);
    await handleRefetch(searchTerm, true);
    setCategorizationMetadataValuesLoading(false);
  };

  const onSubmit = (
    name: string,
    description: string,
    adminAccess: boolean,
  ) => {
    upsertCategorizationMetadata({
      variables: {
        input: {
          input: {
            id: categorizationMetadataKeyId,
            name,
            description,
            adminAccess,
            categorizationMetadataValuesToAdd: valuesToAdd.map(
              (valueToAdd) => valueToAdd.name,
            ),
            categorizationMetadataValuesToRemove: valuesToDelete,
          },
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.upsertCategorizationMetadata?.errors) {
          flashError(response?.upsertCategorizationMetadata.errors);
        } else {
          // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
          window.location.href = `/settings/metadata_validations/${response?.upsertCategorizationMetadata?.categorizationMetadataKey?.id}`;
        }
      })
      .catch(() => {
        flashError("An error occurred");
      });
  };

  const { data, loading } = useUpsertCategorizationMetadataKeyViewQuery({
    skip: !categorizationMetadataKeyId,
    variables: {
      id: categorizationMetadataKeyId,
    },
  });

  const categorizationMetadataKey = data?.categorizationMetadataKey;

  const validate = Yup.object({
    description: Yup.string().max(
      100,
      "Description must be at most 100 characters",
    ),
  });

  const initialValues = {
    name: categorizationMetadataKey?.name || "",
    description: categorizationMetadataKey?.description || "",
    adminAccess: [categorizationMetadataKey?.adminAccess || false],
  };

  function handleRemovingValues(value: { name: string; id: string }) {
    if (value.id) {
      setValuesToDelete([...valuesToDelete, value.id]);
    } else {
      const indexOfValueToRemove = findIndex(valuesToAdd, {
        name: value.name,
        id: "",
      });
      if (indexOfValueToRemove !== -1) {
        const updatedValuesToAdd = [...valuesToAdd];
        updatedValuesToAdd.splice(indexOfValueToRemove, 1);
        setValuesToAdd(updatedValuesToAdd);
      }
    }
  }

  function handleRemoveAll(allValues: { name: string; id: string }[]) {
    const valuesToRemove: string[] = [];
    allValues.forEach((value) => {
      if (value.id) {
        valuesToRemove.push(value.id);
      }
    });

    setValuesToDelete(valuesToRemove);
    setValuesToAdd([]);
  }

  const handleArchive = () => {
    discardCategorizationMetadataKey({
      variables: {
        input: {
          id: categorizationMetadataKeyId,
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.discardCategorizationMetadataKey?.errors) {
          flashError(response?.discardCategorizationMetadataKey.errors);
        } else {
          history.push("/settings/metadata_validations");
        }
      })
      .catch(() => {
        flashError("An error occurred");
      });
  };

  const right = (
    <div className="flex flex-row space-x-4">
      <Button
        buttonType="link"
        onClick={() => history.push("/settings/metadata_validations")}
      >
        Cancel
      </Button>
      {categorizationMetadataKeyId && (
        <Button buttonType="secondary" onClick={handleArchive}>
          Archive
        </Button>
      )}
      <Button
        buttonType="primary"
        disabled={formikRef.current?.isSubmitting}
        onClick={() => {
          if (formikRef.current) {
            formikRef.current.handleSubmit();
          }
        }}
      >
        {categorizationMetadataKeyId ? "Save" : "Create"}
      </Button>
    </div>
  );

  return (
    <PageHeader
      title="Category"
      loading={loading}
      right={right}
      hideBreadCrumbs
    >
      {isModalOpen && (
        <CreateCategorizationMetadataValueModal
          isOpen={isModalOpen}
          setCloseModal={setIsModalOpen}
          values={valuesToAdd}
          setValues={setValuesToAdd}
        />
      )}
      <Stack className="gap-4">
        <Formik
          initialValues={initialValues}
          onSubmit={({ name, description, adminAccess }) => {
            const formattedAdminAccess =
              adminAccess.length === 0
                ? false
                : adminAccess[1] || adminAccess[0];

            onSubmit(name, description, formattedAdminAccess);
          }}
          innerRef={
            formikRef as React.RefObject<
              FormikProps<CategorizationMetadataValidationFormValues>
            >
          }
          validationSchema={validate}
          enableReinitialize
        >
          <Form className="w-1/2 min-w-[300px]">
            <div className="grid grid-cols-1 gap-4">
              <FieldGroup>
                <Label id="name" className="font-medium">
                  Name
                </Label>
                <Field
                  id="name"
                  name="name"
                  component={FormikInputField}
                  placeholder="Key Name"
                  className="w-1/2"
                />
                <FormikErrorMessage name="description" />
              </FieldGroup>
              <FieldGroup>
                <Label id="description" className="font-medium">
                  Description
                </Label>
                <Field
                  id="description"
                  name="description"
                  component={FormikInputField}
                  placeholder="Key Description"
                  className="w-1/2"
                />
                <FormikErrorMessage name="description" />
              </FieldGroup>
              <FieldGroup direction="left-to-right">
                <Field
                  id="adminAccess"
                  name="adminAccess"
                  type="checkbox"
                  value
                  component={FormikCheckboxField}
                />
                <Label id="adminAccess" className="font-medium">
                  Admin Access
                </Label>
                <FormikErrorMessage name="adminAccess" />
              </FieldGroup>
              <p className="-mt-2 text-xs text-gray-600">
                Restrict permissions for adding or removing allowed values for
                this metadata key to users in the administrator role.{" "}
              </p>
            </div>
            <div className="mt-8 min-w-fit rounded-md border border-alpha-black-100 bg-background-default">
              <CategorizationMetadataValuesList
                categorizationMetadataValues={[
                  ...(options || []),
                  ...valuesToAdd,
                ]
                  .filter((categorizationMetadataValue) =>
                    categorizationMetadataValue.name.includes(searchTerm),
                  )
                  .filter(
                    (categorizationMetadataValue) =>
                      !valuesToDelete.includes(categorizationMetadataValue.id),
                  )}
                onNextPage={() => {
                  void handleLoadMore();
                }}
                loading={categorizationMetadataValuesLoading}
                title="Allowed Values"
                buttonAction={handleRemovingValues}
                removeAll={handleRemoveAll}
                onSearch={(value: string) => {
                  handleSearch(value);
                }}
                searchTerm={searchTerm}
                searchBar
                buttonType="secondary"
                buttonText="Remove"
                buttonClass="text-red-500 bg-red-50 hover:bg-red-100 hover:border-red-300 transition-colors duration-200 ease-in-out border-red-100"
                icon={
                  <Icon
                    iconName="block_ads"
                    size="s"
                    color="currentColor"
                    className="text-red-300"
                  />
                }
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                hasMore={hasNextPage}
              />
            </div>
          </Form>
        </Formik>
      </Stack>
    </PageHeader>
  );
}

export default CategorizationMetadataValidationForm;
