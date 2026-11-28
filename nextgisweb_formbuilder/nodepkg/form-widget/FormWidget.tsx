import { observer } from "mobx-react-lite";
import { useCallback, useEffect, useState } from "react";

import { Alert, Spin } from "@nextgisweb/gui/antd";
import { extractError } from "@nextgisweb/gui/error";
import type { ErrorInfo } from "@nextgisweb/gui/error/extractError";
import { route } from "@nextgisweb/pyramid/api";
import { useAbortController } from "@nextgisweb/pyramid/hook";
import { gettext } from "@nextgisweb/pyramid/i18n";
import type { EditorWidget } from "@nextgisweb/resource/type";

import type { FormbuilderValue } from "../editor-widget/FormbuilderEditorStore";
import { FormbuilderEditorWidget } from "../editor-widget/FormbuilderEditorWidget";
import { isFieldOccupied } from "../editor-widget/util/fieldRelatedOperations";
import { serializeData } from "../editor-widget/util/serializeData";

import type { FormStore } from "./FormStore";

import "./FormWidget.less";

export const FormWidget: EditorWidget<FormStore> = observer(({ store }) => {
  const { initEditorData, isNgfp } = store;
  const { loading, resourceId, parent } = store.composite;

  const needsConversion = isNgfp && initEditorData === undefined;
  const [conversionError, setConversionError] = useState<ErrorInfo>();

  const { makeSignal, abort } = useAbortController();

  useEffect(() => {
    if (loading || resourceId === null || !needsConversion) {
      return;
    }

    const signal = makeSignal();
    route("formbuilder.formbuilder_form_convert")
      .post({ json: { resource: { id: resourceId } }, signal })
      .then((value) => {
        if (signal.aborted) return;
        store.setInitEditorData({ value });
      })
      .catch((e) => {
        if (!signal.aborted) setConversionError(extractError(e));
      });

    return () => abort();
  }, [abort, loading, makeSignal, needsConversion, resourceId, store]);

  const onValueChange = useCallback(
    (value: FormbuilderValue) => {
      const usedFields = value.fields.filter((field) =>
        isFieldOccupied(field.keyname, value.tree)
      );

      store.setEditorData({
        geometryType: value.geometryType,
        fields: usedFields,
        items: serializeData(value.tree),
        updateFeatureLayerFields: value.updateFeatureLayerFields,
      });
    },
    [store]
  );

  if (loading || needsConversion) {
    return (
      <div className="ngw-formbuilder-form-widget">
        {conversionError ? (
          <Alert
            type="error"
            showIcon
            title={conversionError.title}
            description={conversionError.message}
          />
        ) : (
          <Spin />
        )}
      </div>
    );
  }

  return (
    <div className="ngw-formbuilder-form-widget">
      <FormbuilderEditorWidget
        value={initEditorData}
        parent={parent}
        setDirty={store.setDirty}
        onChange={onValueChange}
      />
    </div>
  );
});

FormWidget.displayName = "FormWidget";
FormWidget.title = gettext("Form");
FormWidget.activateOn = { create: true, update: true };
FormWidget.order = -50;
