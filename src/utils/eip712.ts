import * as metaUtils from "@metamask/utils";
import * as ethKeccak from "ethereum-cryptography/keccak";
import * as metaAbiUtils from "@metamask/abi-utils";
import * as metaAbiParsers from "@metamask/abi-utils/dist/parsers";
import { padStart } from "@metamask/abi-utils/dist/utils";

const SignTypedDataVersion = {
  V1: "V1",
  V3: "V3",
  V4: "V4",
};

const TYPED_MESSAGE_SCHEMA: any = {
  type: "object",
  properties: {
    types: {
      type: "object",
      additionalProperties: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            type: { type: "string" },
          },
          required: ["name", "type"],
        },
      },
    },
    primaryType: { type: "string" },
    domain: { type: "object" },
    message: { type: "object" },
  },
  required: ["types", "primaryType", "domain", "message"],
};

function arrToBufArr(arr: any): any {
  if (!Array.isArray(arr)) {
    return Buffer.from(arr);
  }

  return arr.map((a: any) => arrToBufArr(a));
}

function sanitizeData(data: any) {
  const sanitizedData: any = {};

  // eslint-disable-next-line no-restricted-syntax
  for (const key in TYPED_MESSAGE_SCHEMA.properties) {
    if (data[key]) {
      sanitizedData[key] = data[key];
    }
  }
  if ("types" in sanitizedData) {
    // TODO: Fix types
    // eslint-disable-next-line prefer-object-spread
    sanitizedData.types = Object.assign(
      { EIP712Domain: [] },
      sanitizedData.types,
    );
  }

  return sanitizedData;
}

function reallyStrangeAddressToBytes(address: any) {
  let addressValue = BigInt(0);

  for (let i = 0; i < address.length; i += 1) {
    const character = BigInt(address.charCodeAt(i) - 48);

    addressValue *= BigInt(10);
    // 'a'
    if (character >= 49) {
      addressValue += character - BigInt(49) + BigInt(0xa);
      // 'A'
    } else if (character >= 17) {
      addressValue += character - BigInt(17) + BigInt(0xa);
      // '0' - '9'
    } else {
      addressValue += character;
    }
  }
  return padStart(metaUtils.bigIntToBytes(addressValue), 20);
}

function parseNumber(type: any, value: any) {
  metaUtils.assert(
    value !== null,
    `Unable to encode value: Invalid number. Expected a valid number value, but received "${value}".`,
  );
  const bigIntValue = BigInt(value);
  const length = metaAbiParsers.getLength(type);
  const maxValue = BigInt(2) ** BigInt(length) - BigInt(1);
  // Note that this is not accurate, since the actual maximum value for unsigned
  // integers is `2 ^ (length - 1) - 1`, but this is required for backwards
  // compatibility with the old implementation.

  metaUtils.assert(
    bigIntValue >= -maxValue && bigIntValue <= maxValue,
    `Unable to encode value: Number "${value}" is out of range for type "${type}".`,
  );
  return bigIntValue;
}

function findTypeDependencies(
  primaryType: any,
  types: any,
  results = new Set(),
) {
  if (typeof primaryType !== "string") {
    throw new Error(
      `Invalid findTypeDependencies input ${JSON.stringify(primaryType)}`,
    );
  }

  const match: any = primaryType.match(/^\w*/u);

  [primaryType] = match;

  if (results.has(primaryType) || types[primaryType] === undefined) {
    return results;
  }

  results.add(primaryType);

  // eslint-disable-next-line no-restricted-syntax
  for (const field of types[primaryType]) {
    findTypeDependencies(field.type, types, results);
  }
  return results;
}

function encodeType(primaryType: any, types: any) {
  let result = "";
  const unsortedDeps = findTypeDependencies(primaryType, types);

  unsortedDeps.delete(primaryType);
  const deps = [primaryType, ...Array.from(unsortedDeps).sort()];

  // eslint-disable-next-line no-restricted-syntax
  for (const type of deps) {
    const children = types[type];

    if (!children) {
      throw new Error(`No type definition specified: ${type}`);
    }

    result += `${type}(${types[type]
      .map(({ name, type: t }: any) => `${t} ${name}`)
      .join(",")})`;
  }

  return result;
}

function hashType(primaryType: any, types: any) {
  const encodedHashType = metaUtils.stringToBytes(
    encodeType(primaryType, types),
  );

  return arrToBufArr(ethKeccak.keccak256(encodedHashType));
}

const validateVersion = (version: string, allowedVersions: string[]) => {
  if (!Object.keys(SignTypedDataVersion).includes(version)) {
    throw new Error(`Invalid version: '${version}'`);
  } else if (allowedVersions && !allowedVersions.includes(version)) {
    throw new Error(
      `SignTypedDataVersion not allowed: '${version}'. Allowed versions are: ${allowedVersions.join(
        ", ",
      )}`,
    );
  }
};

function encodeField(
  types: any,
  name: any,
  type: any,
  // TODO: constrain type on `value`
  value: any,
  version: string,
) {
  validateVersion(version, [SignTypedDataVersion.V3, SignTypedDataVersion.V4]);
  if (types[type] !== undefined) {
    return [
      "bytes32",
      // TODO: return Buffer, remove string from return type
      version === SignTypedDataVersion.V4 && value == null // eslint-disable-line no-eq-null
        ? "0x0000000000000000000000000000000000000000000000000000000000000000"
        : arrToBufArr(
            // eslint-disable-next-line no-use-before-define
            ethKeccak.keccak256(encodeData(type, value, types, version)),
          ),
    ];
  }
  // `function` is supported in `@metamask/abi-utils`, but not allowed by
  // EIP-712, so we throw an error here.

  if (type === "function") {
    throw new Error('Unsupported or invalid type: "function"');
  }

  if (value === undefined) {
    throw new Error(`missing value for field ${name} of type ${type}`);
  }

  if (type === "address") {
    if (typeof value === "number") {
      return ["address", padStart(metaUtils.numberToBytes(value), 20)];
    }

    if (metaUtils.isStrictHexString(value)) {
      return ["address", metaUtils.add0x(value)];
    }

    if (typeof value === "string") {
      return ["address", reallyStrangeAddressToBytes(value).subarray(0, 20)];
    }
  }

  if (type === "bool") {
    return ["bool", Boolean(value)];
  }

  if (type === "bytes") {
    if (typeof value === "number") {
      value = metaUtils.numberToBytes(value);
    } else if (metaUtils.isStrictHexString(value) || value === "0x") {
      value = metaUtils.hexToBytes(value);
    } else if (typeof value === "string") {
      value = metaUtils.stringToBytes(value);
    }

    return ["bytes32", arrToBufArr(ethKeccak.keccak256(value))];
  }

  if (type.startsWith("bytes") && type !== "bytes" && !type.includes("[")) {
    if (typeof value === "number") {
      if (value < 0) {
        return ["bytes32", new Uint8Array(32)];
      }

      return ["bytes32", metaUtils.bigIntToBytes(BigInt(value))];
    }

    if (metaUtils.isStrictHexString(value)) {
      return ["bytes32", metaUtils.hexToBytes(value)];
    }

    return ["bytes32", value];
  }

  if (type.startsWith("int") && !type.includes("[")) {
    const bigIntValue = parseNumber(type, value);

    if (bigIntValue >= BigInt(0)) {
      return ["uint256", bigIntValue];
    }

    return ["int256", bigIntValue];
  }

  if (type === "string") {
    if (typeof value === "number") {
      value = metaUtils.numberToBytes(value);
    } else {
      value = metaUtils.stringToBytes(
        value !== null && value !== 0 ? value : "",
      );
    }

    return ["bytes32", arrToBufArr(ethKeccak.keccak256(value))];
  }

  if (type.endsWith("]")) {
    if (version === SignTypedDataVersion.V3) {
      throw new Error(
        "Arrays are unimplemented in encodeData; use V4 extension",
      );
    }

    const parsedType: any = type.slice(0, type.lastIndexOf("["));

    const typeValuePairs = value.map((item: any) =>
      encodeField(types, name, parsedType, item, version),
    );

    return [
      "bytes32",
      arrToBufArr(
        ethKeccak.keccak256(
          metaAbiUtils.encode(
            typeValuePairs.map(([t]: any) => t),
            typeValuePairs.map(([, v]: any) => v),
          ),
        ),
      ),
    ];
  }

  return [type, value];
}

function encodeData(primaryType: any, data: any, types: any, version: string) {
  validateVersion(version, [SignTypedDataVersion.V3, SignTypedDataVersion.V4]);
  const encodedTypes = ["bytes32"];
  const encodedValues = [hashType(primaryType, types)];

  // eslint-disable-next-line no-restricted-syntax
  for (const field of types[primaryType]) {
    if (version === SignTypedDataVersion.V3 && data[field.name] === undefined) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const [type, value] = encodeField(
      types,
      field.name,
      field.type,
      data[field.name],
      version,
    );

    encodedTypes.push(type);
    encodedValues.push(value);
  }

  return arrToBufArr(metaAbiUtils.encode(encodedTypes, encodedValues));
}

function hashStruct(primaryType: any, data: any, types: any, version: any) {
  validateVersion(version, [SignTypedDataVersion.V3, SignTypedDataVersion.V4]);
  const encoded = encodeData(primaryType, data, types, version);
  const hashed = ethKeccak.keccak256(encoded);
  const buf = arrToBufArr(hashed);

  return buf;
}

export const eip712DomainHash = (typedData: any, version: string) => {
  validateVersion(version, [SignTypedDataVersion.V3, SignTypedDataVersion.V4]);
  const sanitizedData = sanitizeData(typedData);
  const { domain } = sanitizedData;
  const domainType = { EIP712Domain: sanitizedData.types.EIP712Domain };

  return hashStruct("EIP712Domain", domain, domainType, version);
};

export const eip712Hash = (typedData: any, version: string) => {
  validateVersion(version, [SignTypedDataVersion.V3, SignTypedDataVersion.V4]);
  const sanitizedData = sanitizeData(typedData);

  const parts = [metaUtils.hexToBytes("1901")];

  parts.push(eip712DomainHash(typedData, version));
  if (sanitizedData.primaryType !== "EIP712Domain") {
    parts.push(
      hashStruct(
        // TODO: Validate that this is a string, so this type cast can be removed.
        sanitizedData.primaryType,
        sanitizedData.message,
        sanitizedData.types,
        version,
      ),
    );
  }

  return arrToBufArr(ethKeccak.keccak256(metaUtils.concatBytes(parts)));
};
