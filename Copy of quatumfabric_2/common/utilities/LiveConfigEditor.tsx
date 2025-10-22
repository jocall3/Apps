import React, { useEffect, useState } from "react";
import requestApi from "../../common/utilities/requestApi";
import Icon from "../../common/ui-components/Icon/Icon";
import Button from "../../common/ui-components/Button/Button";
import {
  PopoverPanel,
  PopoverTrigger,
  Popover,
} from "../../common/ui-components/Popover/Popover";
import Heading from "../../common/ui-components/Heading/Heading";

function setOverrides(data: unknown) {
  return requestApi("/live-config-local-override", null, "POST", {
    config: data,
  });
}

function getOverrides() {
  return requestApi("/live-config-local-override", null, "GET")
    .json((data) => data)
    .catch(() => ({}));
}

function LiveConfigEditor() {
  const [editorValue, setEditorValue] = useState("");

  function reload() {
    void getOverrides().then((data) => {
      setEditorValue(JSON.stringify(data, null, 2));
    });
  }

  function handleSave(callback: () => void) {
    setOverrides(editorValue);
    callback();
  }

  function handleReset() {
    setEditorValue("{}");
    setOverrides({});
  }

  useEffect(() => {
    getOverrides()
      .then((data) => {
        setEditorValue(JSON.stringify(data, null, 2));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="fixed bottom-20 right-6 z-40">
      <Popover>
        <PopoverTrigger as="button">
          <Heading
            level="h4"
            size="l"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-alpha-black-200 bg-white text-center shadow-md"
          >
            <Icon iconName="settings_1" size="l" />
          </Heading>
        </PopoverTrigger>
        <PopoverPanel
          className="help-button-panel py-2"
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          {({ close }) => (
            <div className="w-[600px]">
              <div>
                <div className="mx-4">
                  <Heading level="h4" size="l">
                    Local LiveConfig Overrides
                  </Heading>
                  <p className="my-2">
                    This editor allows you to override the LiveConfig values for
                    your local environment.
                  </p>
                </div>
                <textarea
                  className="h-[400px] w-[600px] resize-none border-none bg-gray-50 p-4 font-mono text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                  spellCheck="false"
                  value={editorValue}
                  onChange={(e) => setEditorValue(e.target.value)}
                />
              </div>
              <div className="mx-2 mt-3 flex justify-end">
                <Button
                  className="mx-2"
                  onClick={() => handleSave(close as () => void)}
                >
                  Save
                </Button>
                <Button className="mx-2" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </div>
          )}
        </PopoverPanel>
      </Popover>
    </div>
  );
}

export default LiveConfigEditor;
