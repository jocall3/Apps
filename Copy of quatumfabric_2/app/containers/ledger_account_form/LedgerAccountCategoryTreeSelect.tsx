import React, { useState } from "react";
import { FormikProps, Field } from "formik";
import { v4 as uuidv4 } from "uuid";
import {
  useLedgerAccountCategoriesSelectLazyQuery,
  useLedgerAccountCategoriesValidatorLazyQuery,
} from "../../../generated/dashboard/graphqlSchema";
import type {
  LedgerAccountCategoriesSelectQuery,
  LedgerAccountCategoriesValidatorQuery,
} from "../../../generated/dashboard/graphqlSchema";
import { FormValues } from "../../constants/ledger_account_form";
import { Clickable, Icon } from "../../../common/ui-components";
import type {
  TreeSelectDataModel,
  LabelInValueDataModel,
  CustomTagProps,
  OnChangeExtras,
} from "../../../common/ui-components";
import { useMountEffect } from "../../../common/utilities/useMountEffect";
import { FormikTreeSelectField } from "../../../common/formik";

interface LedgerAccountCategoryTreeSelectProps {
  ledgerId: string;
  currency: string;
  currencyExponent: number | null;
  form: FormikProps<FormValues>;
}

export function formatCategoryData(data?: LedgerAccountCategoriesSelectQuery): {
  newTreeDataRef: Record<string, TreeSelectDataModel>;
  newNodeToCategoryIdMapping: Record<string, string>;
  newCategoryIdToNodeMapping: Record<string, string[]>;
  newTreeData: TreeSelectDataModel[];
} {
  const newTreeData: TreeSelectDataModel[] = [];
  const categoryNames: Record<string, string> = {};
  const categoryChildren: Record<string, string[]> = {};
  const newNodeToCategoryIdMapping: Record<string, string> = {};
  const newCategoryIdToNodeMapping: Record<string, string[]> = {};
  const newTreeDataRef: Record<string, TreeSelectDataModel> = {};

  const queue: Array<{
    categoryId: string;
    nodeId: string;
    parentId: string;
  }> = [];

  data?.ledgerAccountCategories.edges.forEach((categoryData) => {
    categoryNames[categoryData.node.id] = categoryData.node.name;
    categoryChildren[categoryData.node.id] = categoryData.node.childrenIds;
    if (categoryData.node.parentIds.length === 0) {
      queue.push({
        categoryId: categoryData.node.id,
        nodeId: uuidv4(),
        parentId: "",
      });
    }
  });

  while (queue.length > 0) {
    const queueVal = queue.pop();

    if (queueVal !== undefined) {
      const { categoryId, nodeId, parentId } = queueVal;

      const nodeData = {
        key: nodeId,
        value: nodeId,
        pId: parentId,
        id: nodeId,
        title: categoryNames[categoryId],
        categoryId,
      };
      newTreeData.push(nodeData);
      newTreeDataRef[nodeId] = nodeData;

      // mappings
      newNodeToCategoryIdMapping[nodeId] = categoryId;
      if (newCategoryIdToNodeMapping[categoryId]) {
        newCategoryIdToNodeMapping[categoryId].push(nodeId);
      } else {
        newCategoryIdToNodeMapping[categoryId] = [nodeId];
      }

      categoryChildren[categoryId].forEach((child) => {
        queue.push({
          categoryId: child,
          nodeId: uuidv4(),
          parentId: nodeId,
        });
      });
    }
  }

  return {
    newTreeDataRef,
    newNodeToCategoryIdMapping,
    newCategoryIdToNodeMapping,
    newTreeData,
  };
}

export function unselectNodeAndParents(
  categoryId: string,
  all: LabelInValueDataModel[],
  nodeToCategoryIdMapping: Record<string, string>,
  associatedNodes: Set<string>,
) {
  // filter out any nodes that are tagged with the categoryId
  return all.filter(
    (node: LabelInValueDataModel) =>
      !(
        nodeToCategoryIdMapping[node.value || ""] === categoryId ||
        (node.halfChecked !== undefined &&
          associatedNodes.has(node.value as string))
      ),
  );
}

export function selectNodeAndParents(
  value: string,
  treeDataRef: Record<string, TreeSelectDataModel>,
) {
  const selected: LabelInValueDataModel[] = [];
  let nodeData = treeDataRef[value];
  let parentId = nodeData.pId;
  const moreAssociatedNodes: string[] = [];

  // add initial selection
  selected.push({
    disabled: false,
    halfChecked: undefined,
    title: nodeData.title,
    value,
  });
  moreAssociatedNodes.push(value);

  // add any half checked values
  while (parentId) {
    nodeData = treeDataRef[parentId];
    parentId = nodeData.pId;

    selected.push({
      disabled: false,
      halfChecked: true,
      title: nodeData.title,
      value: nodeData.id || "",
    });
    moreAssociatedNodes.push(nodeData.id || "");
  }

  return { selected, moreAssociatedNodes };
}

export function getNewSelectedNodes(
  nodeId: string,
  chosenCategoryId: string,
  selectedNodes: LabelInValueDataModel[],
  treeDataRef: Record<string, TreeSelectDataModel>,
  nodeToCategoryIdMapping: Record<string, string>,
  categoryIdToNodeMapping: Record<string, string[]>,
  nodesToRender: Set<string>,
  associatedNodes: Record<string, Set<string>>,
  data?: LedgerAccountCategoriesValidatorQuery,
): {
  newSelectedNodes: LabelInValueDataModel[];
  newNodesToRender: Set<string>;
  newAssociatedNodes: Record<string, Set<string>>;
} {
  let newSelectedNodes: LabelInValueDataModel[] = selectedNodes;
  const newAssociatedNodes: Record<string, Set<string>> = associatedNodes;
  const newNodesToRender: Set<string> = nodesToRender;

  if (data?.ledgerAccountCategoriesValidator?.badCategoryIds?.length) {
    data?.ledgerAccountCategoriesValidator?.badCategoryIds.forEach(
      (badCategoryId: string) => {
        newSelectedNodes = unselectNodeAndParents(
          badCategoryId,
          newSelectedNodes,
          nodeToCategoryIdMapping,
          associatedNodes[badCategoryId] || new Set(),
        );

        categoryIdToNodeMapping[badCategoryId].forEach((removedNodeId) => {
          newNodesToRender.delete(removedNodeId);
        });

        newAssociatedNodes[badCategoryId] = new Set();
      },
    );
  }

  let associatedNodesArray: string[] = [];
  categoryIdToNodeMapping[chosenCategoryId].forEach((val) => {
    const { selected, moreAssociatedNodes } = selectNodeAndParents(
      val,
      treeDataRef,
    );

    newSelectedNodes = newSelectedNodes.concat(selected);
    associatedNodesArray = associatedNodesArray.concat(moreAssociatedNodes);
  });

  newAssociatedNodes[chosenCategoryId] = new Set(associatedNodesArray);

  newNodesToRender.add(nodeId);

  return {
    newSelectedNodes,
    newNodesToRender,
    newAssociatedNodes,
  };
}

export default function LedgerAccountCategoryTreeSelect({
  ledgerId,
  currency,
  currencyExponent,
  form,
}: LedgerAccountCategoryTreeSelectProps) {
  const [nodeToCategoryIdMapping, setNodeToCategoryIdMapping] = useState<
    Record<string, string>
  >({});
  const [categoryIdToNodeMapping, setCategoryIdToNodeMapping] = useState<
    Record<string, string[]>
  >({});
  const [selectedValues, setSelectedValues] = useState<
    Array<LabelInValueDataModel>
  >([]);
  const [nodesToRender, setNodesToRender] = useState<Set<string>>(new Set());
  const [treeData, setTreeData] = useState<Array<TreeSelectDataModel>>([]);
  const [treeDataRef, setTreeDataRef] = useState<
    Record<string, TreeSelectDataModel>
  >({});
  const [associatedNodes, setAssociatedNodes] = useState<
    Record<string, Set<string>>
  >({});

  const [validateChosenCategory] =
    useLedgerAccountCategoriesValidatorLazyQuery();

  const getCategoriesListFromLabelList = (
    labelList: LabelInValueDataModel[],
  ) => {
    const filteredLabelList = labelList.filter((node) =>
      nodesToRender.has(node.value as string),
    );

    return filteredLabelList.map((node) => ({
      label: node.title,
      value: nodeToCategoryIdMapping[node.value || ""],
    }));
  };

  const labelListWithoutSelectedValue = (
    labelList: LabelInValueDataModel[],
    nodeId: string,
  ) => labelList.filter((node) => node.value !== nodeId);

  const getCategoriesSetFromLabelList = (
    labelList: Array<{ label: string; value: string }>,
  ) => new Set(labelList.map((node) => node.value));

  const didUnselectValue = (categoriesSet: Set<string>, categoryId: string) =>
    categoriesSet.has(categoryId);

  const onChange = (
    labelList: LabelInValueDataModel[],
    _label: unknown,
    extra: OnChangeExtras,
    setOnChangeValue: (
      newValues: Array<{ label: string; value: string }>,
    ) => void,
  ) => {
    let removeAll = true;
    labelList.forEach((label) => {
      if (label.halfChecked === undefined) {
        removeAll = false;
      }
    });

    if (removeAll) {
      setSelectedValues([]);
      setOnChangeValue([]);
    } else if (
      didUnselectValue(
        getCategoriesSetFromLabelList(form.values.category),
        nodeToCategoryIdMapping[extra.triggerValue],
      )
    ) {
      const newNodesToRender = nodesToRender;
      let newSelectedNodes = labelListWithoutSelectedValue(
        labelList,
        extra.triggerValue,
      );
      const categoryId = nodeToCategoryIdMapping[extra.triggerValue];

      newSelectedNodes = unselectNodeAndParents(
        categoryId,
        newSelectedNodes,
        nodeToCategoryIdMapping,
        associatedNodes[categoryId] || new Set(),
      );

      categoryIdToNodeMapping[categoryId].forEach((removedNodeId) => {
        newNodesToRender.delete(removedNodeId);
      });

      setSelectedValues(newSelectedNodes);
      setNodesToRender(newNodesToRender);
      setOnChangeValue(getCategoriesListFromLabelList(newSelectedNodes));
      setAssociatedNodes({
        ...associatedNodes,
        [categoryId]: new Set(),
      });
    } else {
      const chosenCategoryId = nodeToCategoryIdMapping[extra.triggerValue];

      validateChosenCategory({
        variables: {
          selectedCategoryIds: Array.from(
            getCategoriesSetFromLabelList(form.values.category),
          ),
          chosenCategoryId,
        },
      }).then(
        ({ data }) => {
          const { newSelectedNodes, newNodesToRender, newAssociatedNodes } =
            getNewSelectedNodes(
              extra.triggerValue,
              chosenCategoryId,
              labelListWithoutSelectedValue(labelList, extra.triggerValue),
              treeDataRef,
              nodeToCategoryIdMapping,
              categoryIdToNodeMapping,
              nodesToRender,
              associatedNodes,
              data,
            );

          setSelectedValues(newSelectedNodes);
          setNodesToRender(newNodesToRender);
          setAssociatedNodes(newAssociatedNodes);
          setOnChangeValue(getCategoriesListFromLabelList(newSelectedNodes));
        },
        () => {},
      );
    }
  };

  const customTagRenderer = (tagProps: CustomTagProps): React.ReactElement => {
    if (nodesToRender.has(tagProps.value)) {
      return (
        <div className="mx-1 my-0.5 flex h-5 flex-row rounded-sm bg-gray-50 pt-0.5 align-middle">
          <div className="px-1 text-xs font-normal">{tagProps.label}</div>
          <Clickable onClick={() => tagProps.onClose()}>
            <div className="px-1">
              <Icon
                iconName="clear"
                size="s"
                color="currentColor"
                className="text-gray-500"
              />
            </div>
          </Clickable>
        </div>
      );
    }

    return <div />;
  };

  const [getLedgerAccountCategories] =
    useLedgerAccountCategoriesSelectLazyQuery();

  useMountEffect((): void => {
    getLedgerAccountCategories({
      variables: {
        ledgerId,
        currency,
        currencyExponent,
      },
    }).then(
      ({ data }) => {
        const {
          newTreeDataRef,
          newNodeToCategoryIdMapping,
          newCategoryIdToNodeMapping,
          newTreeData,
        } = formatCategoryData(data);

        setTreeData(newTreeData);
        setTreeDataRef(newTreeDataRef);
        setNodeToCategoryIdMapping(newNodeToCategoryIdMapping);
        setCategoryIdToNodeMapping(newCategoryIdToNodeMapping);
      },
      () => {},
    );
  });

  return (
    <Field
      id="category"
      name="category"
      component={FormikTreeSelectField}
      selectedValues={selectedValues}
      treeData={treeData}
      onChange={onChange}
      customTagRenderer={customTagRenderer}
      treeCheckStrictly
    />
  );
}
