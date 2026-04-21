import { findAvailableNameIncrement } from "../helpers/index.js";
import { FindAvailableNameFn } from "../types/index.js";

export const MAX_INCREMENT_ATTEMPTS = 100;

/**
 * Default buffer size used for file operations (32KB)
 */
export const DEFAULT_BUFFER_SIZE = 32 * 1024;

/**
 * Default permission mode for new files (rw-r--r--)
 */
export const DEFAULT_FILE_MODE = 0o644;

/**
 * Default permission mode for new directories (rwxr-xr-x)
 */
export const DEFAULT_DIR_MODE = 0o755;

export const ERR_SAME_FILE = new Error(
  "ERR: Source and Destination are the same!!"
);

export const ERR_MAX_ATTEMPTS_REACHED = new Error(
  "ERR :Maximum increment attempts reached!!"
);

export let FindAvailableName: FindAvailableNameFn = async (
  filePath: string
) => {
  return findAvailableNameIncrement(filePath);
};

/**
 * Regex to remove trailing dash + numbers
  @example file-1 → file | file-99 → file
 */

export const INCREMENT_PATTERN = /-\d+$/;
