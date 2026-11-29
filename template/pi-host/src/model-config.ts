import {
  fauxProvider,
  createModels,
  type Models,
} from "@earendil-works/pi-ai";
import { builtinModels } from "@earendil-works/pi-ai/providers/all";
import type { ModelRef } from "@earendil-works/pi-durable";

const FAUX_PROVIDER = "phmt-inline-faux";

export type InferenceMode = "faux" | "pi-ai";

export type PiHostInferenceConfig = {
  mode: InferenceMode;
  models: Models;
  modelRef: ModelRef;
  faux?: ReturnType<typeof fauxProvider>;
};

function parsePiUseFaux(): boolean | undefined {
  const raw = process.env.PI_USE_FAUX?.trim().toLowerCase();
  if (!raw) return undefined;
  if (raw === "1" || raw === "true" || raw === "yes") return true;
  if (raw === "0" || raw === "false" || raw === "no") return false;
  return undefined;
}

export function modelRefFromEnv(): ModelRef | undefined {
  const provider = process.env.PI_MODEL_PROVIDER?.trim();
  const modelId = process.env.PI_MODEL_ID?.trim();
  if (!provider || !modelId) return undefined;
  return { provider, modelId };
}

function createFauxStack(): Pick<
  PiHostInferenceConfig,
  "models" | "modelRef" | "faux"
> {
  const faux = fauxProvider({ provider: FAUX_PROVIDER });
  const models = createModels();
  models.setProvider(faux.provider);
  return {
    models,
    faux,
    modelRef: {
      provider: FAUX_PROVIDER,
      modelId: faux.getModel().id,
    },
  };
}

async function providerHasCredentials(
  models: Models,
  provider: string,
): Promise<boolean> {
  const auth = await models.getAuth(provider);
  return auth !== undefined;
}

/**
 * Default: faux when `PI_USE_FAUX=1`, keys are missing, or model env is unset.
 * Real pi-ai when `PI_MODEL_PROVIDER` + `PI_MODEL_ID` are set and auth resolves.
 */
export async function resolvePiHostInference(): Promise<PiHostInferenceConfig> {
  const forceFaux = parsePiUseFaux() === true;
  const forceReal = parsePiUseFaux() === false;
  const modelRef = modelRefFromEnv();

  if (forceFaux || !modelRef) {
    if (forceReal && !modelRef) {
      throw new Error(
        "PI_USE_FAUX=0 requires PI_MODEL_PROVIDER and PI_MODEL_ID",
      );
    }
    return { mode: "faux", ...createFauxStack() };
  }

  const models = builtinModels();
  const hasAuth = await providerHasCredentials(models, modelRef.provider);
  if (!hasAuth) {
    if (forceReal) {
      throw new Error(
        `No pi-ai credentials for provider "${modelRef.provider}". Set the provider API key env vars or PI_USE_FAUX=1.`,
      );
    }
    return { mode: "faux", ...createFauxStack() };
  }

  const model = models.getModel(modelRef.provider, modelRef.modelId);
  if (!model) {
    const message = `Unknown model ${modelRef.provider}/${modelRef.modelId}`;
    if (forceReal) throw new Error(message);
    return { mode: "faux", ...createFauxStack() };
  }

  return { mode: "pi-ai", models, modelRef };
}