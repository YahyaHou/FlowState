import fs from "node:fs";
import fsp from "node:fs/promises";
import { pipeline } from "stream/promises";
import {
  DEFAULT_BUFFER_SIZE,
  DEFAULT_DIR_MODE,
  DEFAULT_FILE_MODE,
  ERR_SAME_FILE,
  FindAvailableName
} from "../constants/index.js";
import { equal, exists } from "../helpers/index.js";
import path from "node:path";
import {
  ErrorFailedMovingFile,
  ErrorFailedRemovingOriginal
} from "../errors/index.js";

export async function copy(source: string, destination: string) {
  if (source === destination) {
    throw ERR_SAME_FILE;
  }

  if (await exists(destination)) {
    const identical = await equal(source, destination);

    if (identical) {
      return;
    }

    destination = await FindAvailableName(destination);
  }

  const readStream = fs.createReadStream(source, {
    highWaterMark: DEFAULT_BUFFER_SIZE
  });

  const writeStream = fs.createWriteStream(destination, {
    mode: DEFAULT_FILE_MODE
  });

  await pipeline(readStream, writeStream);
}

/**
 * Copies a file from source to destination, ensuring destination directories exist.
 */
export async function copyWithPaths(source: string, destination: string) {
  const dir = path.dirname(destination);

  try {
    await fsp.mkdir(dir, {
      recursive: true,
      mode: DEFAULT_DIR_MODE
    });
  } catch (err: unknown) {
    throw new Error(
      `Creating destination directory: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  }

  return copy(source, destination);
}

/**
 * fileMove moves a file from src to dst, handling naming conflicts.
  It ensures that the dst file is not overwritten unless it is identical to the src file..
 */
export async function fileMove(source: string, destination: string) {
  if (source === destination) {
    throw ERR_SAME_FILE;
  }

  if (await exists(destination)) {
    let identical;

    try {
      identical = await equal(source, destination);
    } catch (err: unknown) {
      throw new Error(
        `Checking file identity: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }

    if (identical) {
      try {
        await fsp.unlink(source);
      } catch (err: unknown) {
        throw new ErrorFailedRemovingOriginal(source, err);
      }

      return destination;
    }

    try {
      destination = await FindAvailableName(destination);
    } catch (err: unknown) {
      throw new Error(
        `Finding available name: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  }

  try {
    await copyWithPaths(source, destination);
  } catch (err) {
    throw err;
  }

  try {
    await fsp.unlink(source);
  } catch (err: unknown) {
    throw new ErrorFailedRemovingOriginal(source, err);
  }

  return destination;
}

export async function rename(src: string, dst: string) {
  if (src === dst) {
    throw ERR_SAME_FILE;
  }

  if (await exists(dst)) {
    let identical;

    try {
      identical = await equal(src, dst);
    } catch (err: unknown) {
      throw new Error(
        `Checking file identity: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }

    if (identical) {
      try {
        await fsp.unlink(src);
      } catch (err: unknown) {
        throw new ErrorFailedRemovingOriginal(src, err);
      }

      return dst;
    }

    try {
      dst = await FindAvailableName(dst);
    } catch (err: unknown) {
      throw new Error(
        `Finding available name: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  }

  const dir = path.dirname(dst);

  try {
    await fsp.mkdir(dir, {
      recursive: true,
      mode: DEFAULT_DIR_MODE
    });
  } catch (err: unknown) {
    throw new Error(
      `Creating destination directory: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  }

  try {
    await fsp.rename(src, dst);
  } catch (err: unknown) {
    throw new ErrorFailedMovingFile(src, dst, err);
  }

  return dst;
}

export async function move(src: string, dst: string) {
  if (src === dst) {
    throw ERR_SAME_FILE;
  }

  try {
    const finalPath = await rename(src, dst);
    return finalPath;
  } catch (err: any) {
    if (err?.code === "EXDEV") {
      return await fileMove(src, dst);
    }
    throw err;
  }
}
