import fs from "node:fs/promises";
import path from "node:path";

import {
  DEFAULT_BUFFER_SIZE,
  ERR_MAX_ATTEMPTS_REACHED,
  INCREMENT_PATTERN,
  MAX_INCREMENT_ATTEMPTS
} from "../constants/index.js";

export async function findAvailableNameIncrement(baseName: string) {
  const extension = path.extname(baseName);

  const nameWithoutExtension = baseName.slice(0, -extension.length);

  const nameWithoutIncrement = nameWithoutExtension.replace(
    INCREMENT_PATTERN,
    ""
  );

  for (let i = 1; i <= MAX_INCREMENT_ATTEMPTS; i++) {
    const newName = `${nameWithoutIncrement}-${i}${extension}`;

    if (!(await exists(newName))) {
      return newName;
    }
  }

  throw ERR_MAX_ATTEMPTS_REACHED;
}

export async function findAvailableNameTimestamp(baseName: string) {
  const ext = path.extname(baseName);

  const nameWithoutExtension = baseName.slice(0, -ext.length);

  const nameWithoutIncrement = nameWithoutExtension.replace(
    INCREMENT_PATTERN,
    ""
  );

  for (let i = 1; i <= MAX_INCREMENT_ATTEMPTS; i++) {
    const now = new Date();

    const timestamp = now
      .toISOString()
      .replace(/[:.]/g, "-")
      .replace("T", "-")
      .replace("Z", "");

    const newName = `${nameWithoutIncrement}-${timestamp}${ext}`;

    if (!(await exists(newName))) {
      return newName;
    }
  }

  throw ERR_MAX_ATTEMPTS_REACHED;
}

export async function exists(filePath: string) {
  try {
    const stats = await fs.stat(filePath);
    return !stats.isDirectory();
  } catch (err: any) {
    if (err?.code === "ENOENT") {
      return false;
    }
    return false;
  }
}

/**
 * Compares two files and returns true if they have identical content
 */
export async function equal(file1: string, file2: string) {
  let f1Handle: fs.FileHandle | null = null;
  let f2Handle: fs.FileHandle | null = null;

  try {
    const f1Info = await fs.stat(file1);
    const f2Info = await fs.stat(file2);

    if (f1Info.size !== f2Info.size) {
      return false;
    }

    f1Handle = await fs.open(file1, "r");
    f2Handle = await fs.open(file2, "r");

    const buffer1 = Buffer.alloc(DEFAULT_BUFFER_SIZE);
    const buffer2 = Buffer.alloc(DEFAULT_BUFFER_SIZE);

    let position = 0;

    while (true) {
      const { bytesRead: n1 } = await f1Handle.read(
        buffer1,
        0,
        DEFAULT_BUFFER_SIZE,
        position
      );

      const { bytesRead: n2 } = await f2Handle.read(
        buffer2,
        0,
        DEFAULT_BUFFER_SIZE,
        position
      );

      if (
        n1 !== n2 ||
        !buffer1.subarray(0, n1).equals(buffer2.subarray(0, n2))
      ) {
        return false;
      }

      if (n1 === 0 && n2 === 0) {
        return true;
      }

      position += n1;
    }
  } catch (err: unknown) {
    throw new Error(
      `File comparison failed: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  } finally {
    await f1Handle?.close();
    await f2Handle?.close();
  }
}
