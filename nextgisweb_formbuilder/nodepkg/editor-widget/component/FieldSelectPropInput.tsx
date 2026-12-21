import { observer } from "mobx-react-lite";
import { useState } from "react";
import type { FC } from "react";

import { FieldSelect } from "@nextgisweb/feature-layer/field-select";
import type { FieldSelectProps } from "@nextgisweb/feature-layer/field-select";

import type { FormbuilderEditorStore } from "../FormbuilderEditorStore";

import { AddFieldModalButton } from "./AddFieldModalButton";
import type { SerializedFieldFromSchema } from "./PropertiesPanel";

interface FieldSelectInputProps {
  prop: SerializedFieldFromSchema;
  fieldOptions: FieldSelectProps["options"];
  store: FormbuilderEditorStore;
  updateFieldInSelectedInput: (
    newFieldKeyname: string,
    propName: string
  ) => void;
  value?: string;
  onChange?: (value: string) => void;
}

export const FieldSelectInput: FC<FieldSelectInputProps> = observer(
  ({
    prop,
    fieldOptions = [],
    store,
    updateFieldInSelectedInput,
    value,
    onChange,
  }) => {
    const [open, setOpen] = useState(false);

    const mappedOptions =
      fieldOptions?.map((option) => {
        const fullFieldData = store.fields.find(
          (field) => field.keyname === option.value
        );

        const disabledDatatypeChecked =
          option.disabled ||
          !(prop?.datatypes || []).includes(fullFieldData?.datatype || "");

        return {
          ...option,
          datatype: fullFieldData?.datatype,
          disabled: disabledDatatypeChecked,
        };
      }) || [];

    return (
      <FieldSelect
        open={open}
        onOpenChange={setOpen}
        value={value}
        onChange={onChange}
        options={mappedOptions}
        disabled={!store.editable}
        popupRender={(origin) => (
          <>
            {origin}
            <div
              style={{ marginBlockStart: "4px" }}
              onClick={() => setOpen(false)}
            >
              <AddFieldModalButton
                store={store}
                fieldPropKeyname={prop.keyname}
                updateSelectedInputCallback={updateFieldInSelectedInput}
              />
            </div>
          </>
        )}
      />
    );
  }
);

FieldSelectInput.displayName = "FieldSelectInput";
