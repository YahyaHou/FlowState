# FlowState

## 📦 Overview

A fast, safe, and developer-friendly file utilities library. It provides robust APIs for moving, copying, renaming, and comparing files with built-in safety mechanisms such as conflict resolution, cross-filesystem handling, and content comparison.

---

## ✨ Features

- 🚀 Safe file moving with automatic conflict resolution
- 🔁 Cross-filesystem move support (copy + delete fallback)
- 📄 File copying with efficient streaming
- 🧠 Byte-by-byte file comparison
- 🔢 Automatic filename incrementing (`file-1.txt`, `file-2.txt`, etc.)
- ⏱ Timestamp-based filename generation
- 📁 Auto directory creation for destination paths
- ⚡ Stream-based high-performance operations

---

# 📦 Installation

## 1. Install dependencies

```bash
git clone repo

cd repo

npm install

```

## 2. Build the Project

```bash

npm run build

```

## 3. Use locally (development)

```bash

npm link

```

Then inside another project:

```bash

npm link flowstate

```

## 📚 Usage

### Import

```ts
import { move, rename, copy, exists, equal } from "flowstate";
```

🚀 Examples

### Move

Moves a file from source to destination, renaming it if necessary and ensuring cross-filesystem compatibility. If the destination file already exists, it will be renamed with an incrementing suffix.
Will rename if on same filesystem, otherwise will do a cross file system move (copy and remove original).

```ts
import { move } from "flowstate";

const moveFile = async (source: string, destination: string) => {
  await move(source, destination);
  console.log("File moved to:", destination);
};
```

### Rename

If you rename source to destination, adding incrementing suffixes (-1, -2, etc.) if a non-identical file already exists at the destination. Unlike Move, Rename will fail if the files are on different filesystems. Unless you want it to fail if the files are on different filesystems, use Move instead.

```ts
import { rename } from "flowstate";

const renameFile = async (source: string, destination: string) => {
  await rename(source, destination);
  console.log("File renamed to:", destination);
};
```

### Exists

Checks if a file exists at a specified path.

```ts
import { exists } from "flowstate";

const checkFileExistence = async (file: string) => {
  await exists(file);
  console.log(`File ${file} exists.`);
};
```

### Equal

Compares two files byte by byte to check if they are identical.

```ts
import { equal } from "flowstate";

const areFilesEqual = async (first: string, second: string) => {
  const equalFiles = await equal(first, second);
  if (equalFiles) {
    console.log("Files Are equal");
  }
};
```

## License

This Project is under the MIT License.
