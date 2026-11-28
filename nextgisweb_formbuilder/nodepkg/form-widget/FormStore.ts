import { action, actionBound, computed, observableRef } from "mobx";

import type { FeatureLayerGeometryType } from "@nextgisweb/feature-layer/type/api";
import type {
  FormbuilderFormCreate,
  FormbuilderFormItem,
  FormbuilderFormRead,
  FormbuilderFormUpdate,
  FormbuilderTabsItem,
} from "@nextgisweb/formbuilder/type/api";
import type { CompositeStore } from "@nextgisweb/resource/composite/CompositeStore";
import type {
  EditorStore,
  EditorStoreOptions,
} from "@nextgisweb/resource/type";

import type { FormbuilderEditorField } from "../editor-widget/FormbuilderEditorStore";
import type { FormbuilderEditorValue } from "../editor-widget/editorValue";

export type EditorData = {
  geometryType: FeatureLayerGeometryType;
  fields: FormbuilderEditorField[];
  items: Array<FormbuilderTabsItem | FormbuilderFormItem>;
  updateFeatureLayerFields: boolean;
};

export class FormStore implements EditorStore<
  FormbuilderFormRead,
  FormbuilderFormUpdate,
  FormbuilderFormCreate
> {
  readonly identity = "formbuilder_form";
  readonly composite: CompositeStore;

  @observableRef accessor dirty: boolean = false;

  @observableRef accessor editorData: EditorData | undefined = undefined;
  @observableRef accessor isNgfp = false;

  @observableRef accessor initEditorData: FormbuilderEditorValue | undefined =
    undefined;

  constructor({ composite }: EditorStoreOptions) {
    this.composite = composite;
  }

  @action
  load(val: FormbuilderEditorValue | null) {
    this.isNgfp = val?.value === null;
    this.initEditorData = this.isNgfp ? undefined : (val ?? undefined);
    this.editorData = undefined;
    this.dirty = false;
  }

  dump(): FormbuilderFormUpdate | undefined {
    const { editorData } = this;
    if (this.preserveNgfp || !editorData) return undefined;

    return {
      value: {
        geometry_type: editorData.geometryType,
        fields: editorData.fields,
        items: editorData.items,
      },
      update_feature_layer_fields: editorData.updateFeatureLayerFields,
    };
  }

  @action
  setEditorData(value: EditorData) {
    this.editorData = value;
  }

  @action
  setInitEditorData(value: FormbuilderEditorValue) {
    this.initEditorData = value;
  }

  @actionBound
  setDirty(val: boolean) {
    this.dirty = val;
  }

  @computed
  get isValid() {
    return this.preserveNgfp || this.editorData !== undefined;
  }

  @computed
  private get preserveNgfp() {
    return this.isNgfp && !this.dirty;
  }
}
