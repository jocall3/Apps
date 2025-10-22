import React from "react";
import { Handle, Position } from "reactflow";
import ListView from "~/app/components/ListView";
import { Clickable, Drawer, PageHeader, Pill } from "~/common/ui-components";
import {
  PipelineInvocationsHomeDocument,
  PipelineEngineFlowChart__ChildPipelineInvocationsNodeDataType,
} from "~/generated/dashboard/graphqlSchema";
import { PIPELINE_INVOCATION } from "~/generated/dashboard/types/resources";

interface ChildPipelineInvocationsNodeProps {
  data: PipelineEngineFlowChart__ChildPipelineInvocationsNodeDataType;
}

export default function ChildPipelineInvocationsNode({
  data,
}: ChildPipelineInvocationsNodeProps) {
  return (
    <div className="border-stone-400 rounded-md border bg-white px-2 py-2 shadow-md">
      <div className="border-stone-400 flex flex-row items-end justify-between gap-6 border-b pb-1 text-xs">
        <Pill className="text-xs" showTooltip>
          {data.label}
        </Pill>
      </div>
      <div className="pt-2">
        <Drawer
          trigger={
            <Clickable onClick={() => {}}>
              <div className="rounded-sm bg-gray-50 px-2 py-1 font-mono text-xs text-gray-700">
                {data.childPipelineInvocations.length} child pipelines
              </div>
            </Clickable>
          }
        >
          <PageHeader
            title={data.label}
            subtitle="Child Pipelines"
            hideBreadCrumbs
          >
            <ListView
              resource={PIPELINE_INVOCATION}
              graphqlDocument={PipelineInvocationsHomeDocument}
              constantQueryVariables={{
                id: data.childPipelineInvocations.map((pi) => pi.id),
                cell: data.cell,
              }}
              customizableColumns={false}
              disableQueryURLParams
              scrollX
            />
          </PageHeader>
        </Drawer>
      </div>
      <Handle
        type="target"
        position={Position.Top}
        className="h-px w-8 rounded-none border-none !bg-gray-300"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-px w-8 rounded-none border-none !bg-gray-300"
      />
    </div>
  );
}
