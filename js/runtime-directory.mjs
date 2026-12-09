export const runtimeSchemaVersion = 1;

export function validateRuntimeContract(data) {
  if (data?.runtimeSchemaVersion !== runtimeSchemaVersion || data.schemaVersion !== 1 ||
      ![data.sourceFingerprint, data.generatorFingerprint].every(value =>
        typeof value === 'string' && /^[a-f0-9]{64}$/.test(value))) {
    throw new Error('Incompatible runtime dealer directory.');
  }
  return data;
}
