export class ErrorFailedRemovingOriginal extends Error {
  public readonly file: string;
  public readonly cause: unknown;

  constructor(file: string, err: unknown) {
    super(
      `Failed removing original file ${file}: ${String(
        err instanceof Error ? err.message : err
      )}`
    );

    this.name = "ErrorFailedRemovingOriginal";
    this.file = file;
    this.cause = err;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ErrorFailedRemovingOriginal);
    }
  }
}

export class ErrorFailedMovingFile extends Error {
  public readonly src: string;
  public readonly dst: string;
  public readonly cause: unknown;

  constructor(src: string, dst: string, err: unknown) {
    super(
      `Failed moving file ${src} to ${dst}: ${
        err instanceof Error ? err.message : String(err)
      }`
    );

    this.name = "ErrorFailedMovingFile";
    this.src = src;
    this.dst = dst;
    this.cause = err;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ErrorFailedMovingFile);
    }
  }
}
